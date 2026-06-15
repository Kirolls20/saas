from django.db import models
from django.contrib.auth.models import AbstractUser, PermissionsMixin, BaseUserManager
from django.utils import timezone
from django_multitenant.models import TenantModel
from django_multitenant.utils import set_current_tenant
import uuid

class Tenant(models.Model):
    """Model representing a tenant in a multi-tenant application."""
    id= models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    subdomain = models.SlugField(max_length=255, unique=True)
    business_type = models.ForeignKey('public_schema.BusinessType', on_delete=models.PROTECT)
    country = models.ForeignKey('public_schema.Country', on_delete=models.PROTECT)
    logo_url = models.URLField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    is_suspended = models.BooleanField(default=False)
    trial_end_date = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now, editable=False)
    updated_at = models.DateTimeField(auto_now=True)

    
    class Meta:
        db_table = 'tenants'
        ordering = ['-created_at']
    def __str__(self):
        return self.name or str(self.id)
        
    @property
    def is_on_trial(self):
        return self.trial_end_date is not None and self.trial_end_date > timezone.now()

class TenantDomain(models.Model):
    """Custom domains per tenant — shop.pharmacy.com"""
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name="domains")
    domain = models.CharField(max_length=253, unique=True)
    is_primary = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "tenants_domain"
    
    def __str__(self):
        return self.domain



class TenantBranch(TenantModel):
    """Model representing a branch of a tenant."""
    tenant_id = "tenant_id"
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=20, blank=True)   # short code, e.g. "BR01"
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    tax_registration_number = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    is_main = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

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
