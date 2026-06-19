# users/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models
import uuid
from django.utils import timezone
from django_multitenant.models import TenantModel


class User(AbstractUser):
    tenant_id = 'tenant_id'  # For django-multitenant
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE,
        null=True,       # null for superadmins / staff
        blank=True,
        related_name='users'
    )
    is_email_verified = models.BooleanField(default=False)

    def get_branch_ids(self):
         return list(
            self.profile.branch_assignments.filter(is_active=True).values_list('branch_id', flat=True)
        )
    

class UserProfile(models.Model):
    """
    Holds everything that isn't core auth.
    Separated from User so the auth table stays lean.
    """
    tenant_id = 'tenant_id'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    tenant = models.ForeignKey('tenants.Tenant', on_delete=models.CASCADE)

    full_name = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    avatar_url = models.URLField(blank=True, null=True)

    roles = models.ManyToManyField('users.Role', blank=True, related_name='profiles')
    branch_assignments = models.ManyToManyField(
        'tenants.TenantBranch',
        through='UserBranchAssignment',
        blank=True,
    )

    # Login audit
    last_login_ip = models.GenericIPAddressField(null=True, blank=True)
    last_login_at = models.DateTimeField(null=True, blank=True)
    failed_login_count = models.PositiveSmallIntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_profiles'
        indexes = [models.Index(fields=['tenant'])]

    def __str__(self):
        return self.full_name or self.user.username or str(self.id)


    @property
    def is_locked(self) -> bool:
        return self.locked_until is not None and self.locked_until > timezone.now()
    

    def record_failed_login(self, max_attempts: int = 5, lockout_minutes: int = 30):
        self.failed_login_count += 1
        if self.failed_login_count >= max_attempts:
            self.locked_until = timezone.now() + timezone.timedelta(minutes=lockout_minutes)
        self.save(update_fields=['failed_login_count', 'locked_until'])

    def record_successful_login(self, ip: str):
        self.failed_login_count = 0
        self.locked_until = None
        self.last_login_ip = ip
        self.last_login_at = timezone.now()
        self.save(update_fields=[
            'failed_login_count', 'locked_until',
            'last_login_ip', 'last_login_at',
        ])
        

class Role(models.Model):
    """
    Predefined roles. Kept in the public schema — shared across all tenants.
    e.g. TENANT_ADMIN, BRANCH_MANAGER, CASHIER, ACCOUNTANT, VIEWER
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=50, unique=True)   # e.g. 'BRANCH_MANAGER'
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    permissions = models.ManyToManyField('users.Permission', blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'auth_roles'

    def __str__(self):
        return self.code
    


class Permission(models.Model):
    """
    Fine-grained permission nodes.
    e.g. 'inventory.add_item', 'finance.view_ledger', 'pos.process_sale'
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    codename = models.CharField(max_length=100, unique=True)  # 'inventory.add_item'
    name = models.CharField(max_length=200)
    module = models.CharField(max_length=50)                  # 'inventory'

    class Meta:
        db_table = 'auth_permissions_custom'
        ordering = ['module', 'codename']

    def __str__(self):
        return self.codename


class UserBranchAssignment(models.Model):
    """Through model: which branches can this user access?"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    profile = models.ForeignKey(UserProfile, on_delete=models.CASCADE)
    branch = models.ForeignKey('tenants.TenantBranch', on_delete=models.CASCADE)
    is_active = models.BooleanField(default=True)
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'user_branch_assignments'
        unique_together = [('profile', 'branch')]


