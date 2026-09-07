from django.contrib import admin
from .models import BusinessType, Tenant, TenantDomain, Branch, TenantInvitation, TenantAPIKey, TenantUserBranch

admin.site.register(BusinessType)
admin.site.register(Tenant)
admin.site.register(TenantDomain)
admin.site.register(Branch)
admin.site.register(TenantInvitation)
admin.site.register(TenantAPIKey)
admin.site.register(TenantUserBranch)
