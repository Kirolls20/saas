from django.db import models
from django.utils.timezone import now as tz_now
from django_multitenant.models import TenantModel
import uuid


class Tenant(models.Model):
    """Model representing a tenant in a multi-tenant application."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    subdomain = models.SlugField(max_length=255, unique=True)
    business_type = models.ForeignKey('public_schema.BusinessType', on_delete=models.PROTECT)
    country = models.ForeignKey('public_schema.Country', on_delete=models.PROTECT)
    logo_url = models.URLField(blank=True, null=True)

    # Onboarding / company settings
    currency = models.CharField(max_length=3, default='USD')  # ISO 4217
    timezone = models.CharField(max_length=50, default='UTC')
    fiscal_year_start = models.CharField(max_length=20, default='January')
    tax_registration_number = models.CharField(max_length=100, blank=True)
    default_sales_tax = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    is_onboarding_completed = models.BooleanField(default=False)

    is_active = models.BooleanField(default=True)
    is_suspended = models.BooleanField(default=False)
    #trial_end_date = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(default=tz_now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'tenants'
        ordering = ['-created_at']

    def __str__(self):
        return self.name or str(self.id)

    @property
    def is_on_trial(self):
        from django.utils.timezone import now
        return self.trial_end_date is not None and self.trial_end_date > now()


class TenantDomain(models.Model):
    """Custom domains per tenant — shop.pharmacy.com"""
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name="domains")
    domain = models.CharField(max_length=253, unique=True)
    is_primary = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


    class TenantMeta:
        tenant_field_name = "tenant_id"
    class Meta:
        db_table = "tenants_domain"

    def __str__(self):
        return self.domain


class TenantBranch(TenantModel):
    """Model representing a branch of a tenant."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    tax_registration_number = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    is_main = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


    class TenantMeta:
        tenant_field_name = "tenant_id"
    class Meta:
        db_table = 'tenant_branches'
        ordering = ['-created_at']
        indexes = [models.Index(fields=["tenant"])]

    def save(self, *args, **kwargs):
        if not self.code:
            self.code = f"BR{str(self.id)[:6].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name or str(self.id)


class TenantModule(TenantModel):
    """Enabled modules/features for a tenant."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='modules')
    name = models.CharField(max_length=50)  # e.g., 'POS', 'Inventory', 'Accounting', 'HR'
    is_enabled = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


    class TenantMeta:
        tenant_field_name = "tenant_id"
    class Meta:
        db_table = 'tenant_modules'
        unique_together = [('tenant', 'name')]
        indexes = [models.Index(fields=['tenant'])]

    def __str__(self):
        return f"{self.tenant.name} - {self.name}"


class Invitation(TenantModel):
    """Team invitation records for a tenant."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='invitations')
    email = models.EmailField()
    role = models.CharField(max_length=50)  # e.g., 'BRANCH_MANAGER', 'CASHIER', 'ACCOUNTANT'
    is_accepted = models.BooleanField(default=False)
    invited_by = models.ForeignKey('users.User', on_delete=models.SET_NULL, null=True, related_name='sent_invitations')
    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)


    class TenantMeta:
        tenant_field_name = "tenant_id"
    class Meta:
        db_table = 'invitations'
        unique_together = [('tenant', 'email')]
        indexes = [models.Index(fields=['tenant'])]

    def __str__(self):
        return f"Invitation: {self.email} -> {self.role}"