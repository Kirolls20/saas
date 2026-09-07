from django.db import models

from apps.core.models import UUIDModel, TimestampedModel, TenantAwareModel
from apps.settings_app.models import Currency


# ==============================================================================
#                                TENANT MODELS
# ==============================================================================


class BusinessType(UUIDModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True)
    description = models.TextField(blank=True, null=True)
    icon = models.CharField(max_length=155, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = "business_types"
        ordering = ["name"]

    def __str__(self):
        return self.name


class TenantStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    ACTIVE = "active", "Active"
    SUSPENDED = "suspended", "Suspended"
    TRIAL = "trial", "Trial"
    CANCELLED = "cancelled", "Cancelled"
    ARCHIVED = "archived", "Archived"


class Tenant(TimestampedModel):

    # ============================================================
    # IDENTIFICATION
    # ============================================================

    name = models.CharField(max_length=155)
    slug = models.SlugField(max_length=155, unique=True)
    code = models.CharField(max_length=50, unique=True)
    legal_name = models.CharField(max_length=255, blank=True)

    # ============================================================
    # BUSINESS INFORMATION
    # ============================================================

    business_type = models.ForeignKey(
        BusinessType,
        on_delete=models.PROTECT,
        related_name="tenants",
    )
    tax_id = models.CharField(max_length=100, blank=True)

    # ============================================================
    # CONTACT INFORMATION
    # ============================================================

    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    website = models.URLField(blank=True)

    # ============================================================
    # ADDRESS
    # ============================================================

    address = models.TextField(blank=True)
    country = models.ForeignKey(
        "settings_app.Country",
        on_delete=models.PROTECT,
        related_name="tenants",
    )
    city = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)

    # ============================================================
    # LOCALIZATION
    # ============================================================

    timezone = models.CharField(max_length=64, default="Africa/Cairo")
    currency = models.ForeignKey(
        Currency,
        on_delete=models.PROTECT,
        related_name="tenants",
        blank=True,
        null=True
    )
    language = models.CharField(max_length=10, default="en")
    date_format = models.CharField(max_length=30, default="YYYY-MM-DD")
    time_format = models.CharField(max_length=10, default="24h")

    # ============================================================
    # BRANDING
    # ============================================================

    logo = models.ImageField(upload_to="tenants/logos/", blank=True, null=True)

    # ============================================================
    # STATUS
    # ============================================================

    status = models.CharField(
        max_length=20,
        choices=TenantStatus.choices,
        default=TenantStatus.PENDING,
    )
    is_active = models.BooleanField(default=True)

    # ============================================================
    # ONBOARDING
    # ============================================================

    # Set when the tenant finishes the onboarding wizard and is activated.
    # The registration flow does NOT set this — activation happens either via
    # auto-approval (low-risk) or manual admin approval.
    onboarding_completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "tenants"
        ordering = ["name"]

    def __str__(self):
        return self.name


class TenantDomain(TenantAwareModel):
    domain = models.CharField(max_length=155, unique=True)  # fixed typo: was "domian"
    is_primary = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "tenant_domains"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant"],
                condition=models.Q(is_primary=True),
                name="uq_tenant_domain_one_primary_per_tenant",
            ),
        ]

    def __str__(self):
        return self.domain


class Branch(TenantAwareModel):
    name = models.CharField(max_length=155)
    code = models.CharField(max_length=100)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=155)
    timezone = models.CharField(max_length=64, default="Africa/Cairo")
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "branches"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="unique_branch_code_per_tenant",
            ),
        ]

    def __str__(self):
        return self.name


class InvitationStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    ACCEPTED = "accepted", "Accepted"
    EXPIRED = "expired", "Expired"
    REVOKED = "revoked", "Revoked"


class TenantInvitation(TenantAwareModel):
    email = models.EmailField()
    token_hash = models.CharField(max_length=128, unique=True)
    expires_at = models.DateTimeField()
    accepted_at = models.DateTimeField(null=True, blank=True)

    invited_by = models.ForeignKey(
        "accounts.User",
        on_delete=models.PROTECT,
        related_name="sent_tenant_invitations",
    )
    status = models.CharField(
        max_length=20,
        choices=InvitationStatus.choices,
        default=InvitationStatus.PENDING,
    )

    class Meta:
        db_table = "tenant_invitations"
        indexes = [
            models.Index(fields=["tenant", "email"], name="tenant_inv_email_idx"),
            models.Index(fields=["tenant", "status"], name="tenant_inv_status_idx"),
            models.Index(fields=["expires_at"], name="tenant_inv_expires_idx"),
        ]

    def __str__(self):
        return f"{self.email} -> {self.status}"


class TenantAPIKey(TenantAwareModel):
    name = models.CharField(max_length=100)
    key_prefix = models.CharField(max_length=12)
    key_hash = models.CharField(max_length=128, unique=True)
    last_used_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "tenant_api_keys"
        indexes = [
            models.Index(fields=["tenant", "is_active"], name="tenant_api_active_idx"),
            models.Index(fields=["key_prefix"], name="tenant_api_prefix_idx"),
        ]

    def __str__(self):
        return self.name


class TenantUserBranch(TenantAwareModel):
    tenant_user = models.ForeignKey(
        "accounts.TenantUser",
        on_delete=models.PROTECT,
        related_name="branch_access",
    )
    branch = models.ForeignKey(
        Branch,
        on_delete=models.CASCADE,
        related_name="tenant_user_access",
    )

    class Meta:
        db_table = "tenant_user_branch"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "tenant_user", "branch"],
                name="unique_tenant_user_branch",
            ),
        ]