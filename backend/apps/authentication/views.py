from django.db import transaction
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.tenants.models import Tenant, TenantBranch, TenantModule, Invitation
from apps.users.models import Role
from apps.users.permissions import IsEmailVerified

from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    LogoutSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
    EmailVerificationSerializer,
    ResendVerificationSerializer,
    UserProfileSerializer,
    UserInviteSerializer,
    OnboardingCompleteSerializer,
)


class TenantRegistrationView(APIView):
    """Register a new tenant with an admin user."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = serializer.save()

        return Response({
            'message': 'Registration successful. Please check your email to verify your account.',
            'tenant_id': str(result['tenant'].id),
            'user_id': str(result['user'].id),
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """Authenticate user and return JWT tokens."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """Blacklist refresh token to logout."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    """Request password reset email."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'message': 'If an account exists with this email, you will receive a password reset link.'
        }, status=status.HTTP_200_OK)


class PasswordResetConfirmView(APIView):
    """Confirm password reset with token."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'message': 'Password reset successful.'}, status=status.HTTP_200_OK)


class EmailVerificationView(APIView):
    """Verify email with token."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = EmailVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({'message': 'Email verified successfully.'}, status=status.HTTP_200_OK)


class ResendVerificationView(APIView):
    """Resend email verification."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'message': 'If an unverified account exists with this email, a verification link has been sent.'
        }, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """Return the current authenticated user's data."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'is_superuser': user.is_superuser,
            'tenant_id': str(user.tenant_id) if user.tenant_id else None,
            'is_email_verified': user.is_email_verified,
            'is_onboarding_completed': user.tenant.is_onboarding_completed if user.tenant else False,
        })


class UserProfileView(APIView):
    """Get and update user profile."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            profile = request.user.profile
        except Exception:
            return Response(
                {'error': 'User profile not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = UserProfileSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        try:
            profile = request.user.profile
        except Exception:
            return Response(
                {'error': 'User profile not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class UserInviteView(APIView):
    """Invite a user to the tenant."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # Check if user has a tenant
        if not request.user.tenant:
            return Response(
                {'error': 'You must belong to a tenant to invite users.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = UserInviteSerializer(
            data=request.data,
            context={
                'request': request,
                'tenant': request.user.tenant,
            },
        )
        serializer.is_valid(raise_exception=True)
        result = serializer.save()

        return Response({
            'message': 'User invited successfully.',
            'user_id': str(result['user'].id),
            'temp_password': result['temp_password'],
        }, status=status.HTTP_201_CREATED)


def seed_chart_of_accounts(tenant, template_name):
    """Stub: populate chart of accounts for a tenant based on a template."""
    # TODO: Implement actual chart of accounts seeding logic per template
    print(f"Seeding chart of accounts for tenant {tenant.id} with template '{template_name}'")


class OnboardingCompleteView(APIView):
    """Complete the multi-step onboarding wizard in a single atomic transaction."""
    permission_classes = [permissions.IsAuthenticated, IsEmailVerified]

    def post(self, request):
        # Ensure tenant is available via middleware
        tenant = getattr(request, 'tenant', None)
        if not tenant:
            return Response(
                {'error': 'Tenant not found. Ensure tenant middleware is configured.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = OnboardingCompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            self._update_tenant_settings(tenant, data)
            self._create_branches(tenant, data.get('new_branches', []))
            self._update_modules(tenant, data.get('modules', {}))
            self._create_invitations(tenant, request.user, data.get('team_invites', []))
            self._seed_finance(tenant, data.get('finance', {}))

            tenant.is_onboarding_completed = True
            tenant.save(update_fields=['is_onboarding_completed', 'updated_at'])

        user = request.user
        return Response(
            {
                'message': 'Onboarding completed successfully.',
                'tenant_id': str(tenant.id),
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'is_superuser': user.is_superuser,
                    'tenant_id': str(user.tenant_id) if user.tenant_id else None,
                    'is_email_verified': user.is_email_verified,
                    'is_onboarding_completed': True,
                },
            },
            status=status.HTTP_200_OK,
        )

    def _update_tenant_settings(self, tenant, data):
        company = data.get('company', {})
        finance = data.get('finance', {})

        # Company identity fields (set during onboarding)
        if 'name' in company:
            tenant.name = company['name']
        if 'subdomain' in company:
            tenant.subdomain = company['subdomain']
        if 'business_type_id' in company:
            tenant.business_type_id = company['business_type_id']
        if 'country_id' in company:
            tenant.country_id = company['country_id']

        # Company settings
        tenant.logo_url = company.get('logo_url', tenant.logo_url)
        tenant.currency = company.get('currency', tenant.currency)
        tenant.timezone = company.get('timezone', tenant.timezone)
        tenant.fiscal_year_start = company.get('fiscal_year_start', tenant.fiscal_year_start)
        tenant.tax_registration_number = finance.get('tax_registration_number', tenant.tax_registration_number)

        if 'default_sales_tax' in finance:
            tenant.default_sales_tax = finance['default_sales_tax']

        tenant.save(update_fields=[
            'name', 'subdomain', 'business_type_id', 'country_id',
            'logo_url', 'currency', 'timezone', 'fiscal_year_start',
            'tax_registration_number', 'default_sales_tax', 'updated_at',
        ])

    def _create_branches(self, tenant, branch_names):
        for name in branch_names:
            if not TenantBranch.objects.filter(tenant=tenant, name=name).exists():
                TenantBranch.objects.create(tenant=tenant, name=name, is_active=True)

    def _update_modules(self, tenant, modules):
        for module_name, enabled in modules.items():
            TenantModule.objects.update_or_create(
                tenant=tenant,
                name=module_name.capitalize(),
                defaults={'is_enabled': enabled},
            )

    def _create_invitations(self, tenant, invited_by, invites):
        for invite in invites:
            Invitation.objects.get_or_create(
                tenant=tenant,
                email=invite['email'],
                defaults={
                    'role': invite['role'],
                    'invited_by': invited_by,
                },
            )

    def _seed_finance(self, tenant, finance):
        template = finance.get('chart_of_accounts_template')
        if template:
            seed_chart_of_accounts(tenant, template)
