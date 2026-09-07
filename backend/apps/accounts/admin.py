from django.contrib import admin
from .models import User, TenantUser
# Register your models here.

admin.site.register(User)
admin.site.register(TenantUser)