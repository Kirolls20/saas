from rest_framework import permissions


class IsEmailVerified(permissions.BasePermission):
    """Allow access only if the user's email has been verified."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if not request.user.is_email_verified:
            self.message = "Email not verified."
            return False
        return True


class IsOnboardingCompleted(permissions.BasePermission):
    """Allow access only if the tenant has completed onboarding."""

    def has_permission(self, request, view):
        tenant = getattr(request, 'tenant', None)
        if not tenant:
            # Fallback: try to get tenant from the user
            tenant = getattr(request.user, 'tenant', None)
        if not tenant:
            self.message = "Tenant not found."
            return False
        if not tenant.is_onboarding_completed:
            self.message = "Onboarding not completed."
            return False
        return True
