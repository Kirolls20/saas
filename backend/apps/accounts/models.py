import uuid

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
from django.contrib.auth.base_user  import BaseUserManager
from apps.core.models import UUIDModel, TenantAwareModel
# ==============================================================================
#                                ACCOUNTS MODELS
# ==============================================================================


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("Users must have an email address.")
        email = self.normalize_email(email)
        extra_fields.setdefault("username", email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email=None, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email=None, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)



class UserStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    ACTIVE = "active", "Active"
    SUSPENDED = "suspended", "Suspended"
    DISABLED = "disabled", "Disabled"


class User(AbstractUser):
   

    # Overrides AbstractUser's default AutoField PK to match the UUID
    # convention used everywhere else in the system, and to avoid leaking
    # signup volume/order via sequential IDs.
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # ============================================================
    # IDENTITY
    # ============================================================

    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100, blank=True)

    # ============================================================
    # CONTACT
    # ============================================================

    phone = models.CharField(max_length=30, blank=True)

    # ============================================================
    # PROFILE
    # ============================================================

    avatar = models.ImageField(upload_to="users/avatars/", blank=True, null=True)
    job_title = models.CharField(max_length=150, blank=True)

    # ============================================================
    # ACCOUNT STATUS
    # ============================================================

    is_active = models.BooleanField(default=True, db_index=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    # ============================================================
    # USER LIFECYCLE — separate from is_active (which is Django's global
    # "can this account authenticate" flag).
    # ============================================================

    user_status = models.CharField(
        max_length=20,
        choices=UserStatus.choices,
        default=UserStatus.PENDING,
        db_index=True,
    )

    # ============================================================
    # SECURITY
    # ============================================================

    email_verified_at = models.DateTimeField(null=True, blank=True)
    last_login_ip = models.GenericIPAddressField(null=True, blank=True)
    last_password_change = models.DateTimeField(null=True, blank=True)

    # ============================================================
    # PREFERENCES
    # ============================================================

    preferred_language = models.CharField(max_length=10, default="en")
    preferred_timezone = models.CharField(max_length=64, default="Africa/Cairo")

    # ============================================================
    # TIMESTAMPS
    # ============================================================

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # ============================================================
    # DJANGO AUTH
    # ============================================================

    # Email-first: registration/verification/recovery are all built
    # around email as the identifier. `username` stays only because
    # AbstractUser needs some unique field — it isn't surfaced in login.
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []
    objects = UserManager()

    class Meta:
        db_table = "users"
        ordering = ["email"]

    def __str__(self):
        return self.get_full_name() or self.email

    @property
    def full_name(self):
        return self.get_full_name()

    @property
    def is_email_verified(self):
        return self.email_verified_at is not None

    @property
    def is_user_active(self):
        return self.user_status == UserStatus.ACTIVE and self.is_active


class TenantUser(TenantAwareModel):
    """
    Membership of a User in a Tenant, with a role. A User can hold
    multiple TenantUser rows — one per tenant they belong to.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="tenant_users",
    )
    role = models.ForeignKey("permissions.Role", on_delete=models.PROTECT)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "tenant_users"  # fixed typo: was "tenat_users"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "user"],
                name="uq_tenant_user_once_per_tenant",
            ),
        ]

    def __str__(self):
        return f"{self.user.email} -- {self.role.name}"


class UserSession(UUIDModel):
    """
    A login session (backing a refresh token) — scoped to the User
    globally, NOT to a tenant. This matches the existing custom-JWT
    design: the access token carries the active tenant as a claim,
    so one session can mint tokens for any tenant the user belongs
    to (via TenantUser) without re-authenticating.

    Previously this extended TenantAwareModel, which forces a
    non-null tenant FK — that would mean a separate login per tenant,
    contradicting the "single login, switch tenant via claim" design.
    `active_tenant` is kept only for audit/display of the most recent
    context; it doesn't restrict what the session can be used for.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sessions",
    )
    active_tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )

    # Hash of the refresh token, not the raw value — same principle as
    # password/reset-token storage below.
    token_hash = models.CharField(max_length=128, unique=True)

    ip_address = models.GenericIPAddressField(null=True, blank=True)
    device = models.CharField(max_length=100, blank=True)
    user_agent = models.TextField(blank=True)

    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "user_sessions"
        indexes = [
            models.Index(fields=["user"], name="idx_session_user"),
            models.Index(fields=["expires_at"], name="idx_session_expires"),
            models.Index(fields=["revoked_at"], name="idx_session_revoked"),
        ]

    @property
    def is_revoked(self):
        return self.revoked_at is not None

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at

    @property
    def is_active(self):
        return not self.is_revoked and not self.is_expired


class LoginAttempt(UUIDModel):
    """
    Not tenant-scoped: authentication happens before tenant context
    exists (a user logs in once, then a tenant is selected).
    """
    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="login_attempts",
    )
    email = models.EmailField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    success = models.BooleanField(default=False)
    failure_reason = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "login_attempts"
        indexes = [
            models.Index(fields=["email", "created_at"], name="idx_login_attempt_email"),
            models.Index(fields=["ip_address", "created_at"], name="idx_login_attempt_ip"),
            models.Index(fields=["success", "created_at"], name="idx_login_attempt_success"),
        ]


class EmailVerificationToken(UUIDModel):
    """
    Single-use, expiring token for email verification. Stores only a
    hash — the raw token goes out in the email and is never persisted.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="email_verification_tokens",
    )
    token_hash = models.CharField(max_length=128, unique=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "email_verification_tokens"
        indexes = [
            models.Index(fields=["user"], name="idx_email_verif_user"),
            models.Index(fields=["expires_at"], name="idx_email_verif_expires"),
        ]

    @property
    def is_used(self):
        return self.used_at is not None

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at

    @property
    def is_valid(self):
        return not self.is_used and not self.is_expired


class PasswordResetToken(UUIDModel):
    """
    Single-use, expiring token for password recovery. Give this a
    shorter expiry than email verification at the application layer —
    it's the higher-risk of the two flows.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_reset_tokens",
    )
    token_hash = models.CharField(max_length=128, unique=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    requested_ip = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "password_reset_tokens"
        indexes = [
            models.Index(fields=["user"], name="idx_pw_reset_user"),
            models.Index(fields=["expires_at"], name="idx_pw_reset_expires"),
        ]

    @property
    def is_used(self):
        return self.used_at is not None

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at

    @property
    def is_valid(self):
        return not self.is_used and not self.is_expired