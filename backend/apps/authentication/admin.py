from django.contrib import admin
from .models import EmailVerification, PasswordResetToken, ProvisioningToken


@admin.register(EmailVerification)
class EmailVerificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'created_at', 'expires_at', 'is_used']
    list_filter = ['is_used', 'created_at']
    search_fields = ['user__email']
    readonly_fields = ['id', 'token', 'created_at']


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ['user', 'created_at', 'expires_at', 'is_used']
    list_filter = ['is_used', 'created_at']
    search_fields = ['user__email']
    readonly_fields = ['id', 'token', 'created_at']


@admin.register(ProvisioningToken)
class ProvisioningTokenAdmin(admin.ModelAdmin):
    list_display = ['token', 'is_used', 'used_by', 'note', 'expires_at', 'created_at']
    list_filter = ['is_used', 'created_at']
    search_fields = ['note', 'token']
    readonly_fields = ['id', 'token', 'is_used', 'used_by', 'used_at', 'created_at']

    def get_readonly_fields(self, request, obj=None):
        if obj and obj.is_used:
            return self.readonly_fields + ['expires_at', 'note']
        return self.readonly_fields



