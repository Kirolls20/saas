from django.contrib import admin
from .models import Tenant, TenantDomain, TenantBranch


@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = ['name', 'subdomain', 'business_type', 'country', 'is_active', 'is_suspended', 'created_at']
    list_filter = ['is_active', 'is_suspended', 'business_type', 'country']
    search_fields = ['name', 'subdomain']
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(TenantDomain)
class TenantDomainAdmin(admin.ModelAdmin):
    list_display = ['domain', 'tenant', 'is_primary', 'is_verified']
    list_filter = ['is_primary', 'is_verified']
    search_fields = ['domain', 'tenant__name']


@admin.register(TenantBranch)
class TenantBranchAdmin(admin.ModelAdmin):
    list_display = ['name', 'code', 'tenant', 'is_main', 'is_active', 'created_at']
    list_filter = ['is_active', 'is_main', 'tenant']
    search_fields = ['name', 'code', 'tenant__name']
    readonly_fields = ['id', 'created_at']
