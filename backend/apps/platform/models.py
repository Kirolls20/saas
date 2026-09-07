from django.conf import settings
from django.db import models, transaction

from apps.core.models import UUIDModel


class AuditAction(models.TextChoices):
    user_registered = "user_registered", "User registered"
    email_verification_requested = "email_verification_requested", "Email verification requested"
    email_verified = "email_verified", "Email verified"
    verification_failed = "verification_failed", "Verification failed"
    verification_token_expired = "verification_token_expired", "Verification token expired"
    verification_token_reused = "verification_token_reused", "Verification token reused"
    login_succeeded = "login_succeeded", "Login succeeded"
    login_failed = "login_failed", "Login failed"
    tenant_created = "tenant_created", "Tenant created"
    tenant_approved = "tenant_approved", "Tenant approved"
    tenant_rejected = "tenant_rejected", "Tenant rejected"
    tenant_suspended = "tenant_suspended", "Tenant suspended"
    tenant_reactivated = "tenant_reactivated", "Tenant reactivated"
    tenant_user_activated = "tenant_user_activated", "TenantUser activated"
    tenant_user_deactivated = "tenant_user_deactivated", "TenantUser deactivated"
    pos_device_activated = "pos_device_activated", "POS device activated"


class AuditLog(UUIDModel):
    """
    Immutable audit log for security-relevant events.

    Do NOT store passwords, raw verification tokens, PINs, or other secrets
    in `metadata`.
    """
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_actions",
    )
    action = models.CharField(max_length=50, choices=AuditAction.choices, db_index=True)
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    target_type = models.CharField(max_length=50, blank=True)
    target_id = models.CharField(max_length=128, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "audit_logs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["action", "created_at"], name="audit_action_created_idx"),
            models.Index(fields=["tenant", "created_at"], name="audit_tenant_created_idx"),
            models.Index(fields=["actor", "created_at"], name="audit_actor_created_idx"),
        ]

    def __str__(self):
        return f"{self.action} @ {self.created_at}"


class RiskAssessment(UUIDModel):
    """
    Captures risk signals for a registration so the approval policy can
    decide auto-approve vs manual review without re-deriving the signals
    on every login.

    Low-risk → auto-promoted to TRIAL when AUTO_APPROVE_TENANTS is True.
    High-risk → stays PENDING until a platform admin reviews it.
    """
    # Anonymous signals captured at registration time
    email = models.EmailField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)

    # Computed signals
    recent_signup_count_24h = models.PositiveIntegerField(default=0)
    recent_ip_signup_count_24h = models.PositiveIntegerField(default=0)
    is_disposable_domain = models.BooleanField(default=False)

    # Final verdict
    risk_level = models.CharField(
        max_length=20,
        choices=models.TextChoices("RiskLevel", "LOW MEDIUM HIGH"),
        default="LOW",
    )
    auto_approved = models.BooleanField(default=False)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_risk_assessments",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "risk_assessments"
        indexes = [
            models.Index(fields=["email", "created_at"], name="risk_email_created_idx"),
            models.Index(fields=["risk_level", "auto_approved"], name="risk_level_approved_idx"),
        ]

    def __str__(self):
        return f"risk:{self.email} -> {self.risk_level}"


class PlatformAdmin(models.Model):
    """
    Tracks which User accounts have platform-admin privileges.

    Kept as a separate model (not is_superuser) so platform admin is an
    explicit, auditable role distinct from Django superuser status.
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="platform_admin_profile",
    )
    granted_at = models.DateTimeField(auto_now_add=True)
    granted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="granted_platform_admins",
    )
    reason = models.TextField(blank=True)

    class Meta:
        db_table = "platform_admins"

    def __str__(self):
        return f"platform admin: {self.user.email}"


def _require_platform_admin(user):
    if not getattr(user, "platform_admin_profile", None):
        from rest_framework.exceptions import PermissionDenied
        raise PermissionDenied("Platform admin access required.")


def _audit(
    actor=None,
    action=AuditAction.user_registered,
    tenant=None,
    target_type="",
    target_id="",
    ip_address="",
    user_agent="",
    metadata=None,
):
    return AuditLog.objects.create(
        actor=actor,
        action=action,
        tenant=tenant,
        target_type=target_type,
        target_id=target_id,
        ip_address=ip_address,
        user_agent=user_agent,
        metadata=metadata or {},
    )


def _tenant_approve(tenant, reviewed_by=None, ip_address="", user_agent="", rejection_reason=""):
    """
    Transition a PENDING tenant to TRIAL and activate the owner's TenantUser.

    Returns the audit log entry.
    """
    with transaction.atomic():
        tenant = tenant.__class__.objects.select_for_update().get(pk=tenant.pk)
        if tenant.status != "pending":
            raise ValueError(f"Cannot approve tenant in status '{tenant.status}'.")

        tenant.status = "trial"
        tenant.save(update_fields=["status"])

        from apps.accounts.models import TenantUser
        owner_member = (
            TenantUser.objects
            .filter(tenant=tenant, role__code="owner")
            .first()
        )
        if owner_member and not owner_member.is_active:
            owner_member.is_active = True
            owner_member.save(update_fields=["is_active"])

        audit = _audit(
            actor=reviewed_by,
            action=AuditAction.tenant_approved,
            tenant=tenant,
            target_type="tenant",
            target_id=str(tenant.pk),
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={
                "previous_status": "pending",
                "new_status": "trial",
                "owner_activated": bool(owner_member and owner_member.is_active),
            },
        )
        return audit


def _tenant_reject(tenant, reviewed_by=None, ip_address="", user_agent="", rejection_reason=""):
    with transaction.atomic():
        tenant = tenant.__class__.objects.select_for_update().get(pk=tenant.pk)
        if tenant.status != "pending":
            raise ValueError(f"Cannot reject tenant in status '{tenant.status}'.")

        tenant.status = "suspended"
        tenant.save(update_fields=["status"])

        audit = _audit(
            actor=reviewed_by,
            action=AuditAction.tenant_rejected,
            tenant=tenant,
            target_type="tenant",
            target_id=str(tenant.pk),
            ip_address=ip_address,
            user_agent=user_agent,
            metadata={"rejection_reason": rejection_reason},
        )
        return audit


def _tenant_suspend(tenant, reviewed_by=None, ip_address="", user_agent=""):
    with transaction.atomic():
        tenant = tenant.__class__.objects.select_for_update().get(pk=tenant.pk)
        if tenant.status not in ("active", "trial"):
            raise ValueError(f"Cannot suspend tenant in status '{tenant.status}'.")

        tenant.status = "suspended"
        tenant.save(update_fields=["status"])

        audit = _audit(
            actor=reviewed_by,
            action=AuditAction.tenant_suspended,
            tenant=tenant,
            target_type="tenant",
            target_id=str(tenant.pk),
            ip_address=ip_address,
            user_agent=user_agent,
        )
        return audit


def get_risk_level(recent_signups_24h, recent_ip_signups_24h, is_disposable_domain):
    score = 0
    if recent_signups_24h >= 5:
        score += 2
    elif recent_signups_24h >= 3:
        score += 1
    if recent_ip_signups_24h >= 5:
        score += 2
    elif recent_ip_signups_24h >= 3:
        score += 1
    if is_disposable_domain:
        score += 2
    if score >= 4:
        return "HIGH"
    if score >= 2:
        return "MEDIUM"
    return "LOW"


DISPOSABLE_DOMAINS = {
    "mailinator.com", "10minutemail.com", "tempmail.com",
    "guerrillamail.com", "sharklasers.com", "getairmail.com",
    "temp-mail.org", "discardmail.com", "maildrop.cf",
    "trashmail.com", "throwaway.email",
}


def _create_risk_assessment(user, ip_address, user_agent):
    from apps.accounts.models import LoginAttempt
    from django.utils import timezone

    now = timezone.now()
    window_start = now - timezone.timedelta(hours=24)

    recent_emails = LoginAttempt.objects.filter(
        email=user.email, created_at__gte=window_start
    ).count()

    recent_ips = LoginAttempt.objects.filter(
        ip_address=ip_address, created_at__gte=window_start
    ).count() if ip_address else 0

    domain = user.email.split("@")[-1].lower() if "@" in user.email else ""
    is_disposable = domain in DISPOSABLE_DOMAINS

    risk_level = get_risk_level(recent_emails, recent_ips, is_disposable)

    RiskAssessment.objects.create(
        email=user.email,
        ip_address=ip_address,
        user_agent=user_agent,
        recent_signup_count_24h=recent_emails,
        recent_ip_signup_count_24h=recent_ips,
        is_disposable_domain=is_disposable,
        risk_level=risk_level,
    )
