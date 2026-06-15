import uuid
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User, UserProfile, Role, UserBranchAssignment
from apps.tenants.models import Tenant, TenantBranch
from apps.public_schema.models import BusinessType, Country
from .models import EmailVerification, PasswordResetToken


class TenantRegistrationSerializer(serializers.Serializer):
    """Register a new tenant with an admin user."""
    # Tenant fields
    company_name = serializers.CharField(max_length=255)
    subdomain = serializers.SlugField(max_length=255)
    business_type_id = serializers.UUIDField()
    country_id = serializers.UUIDField()
    logo_url = serializers.URLField(required=False, allow_blank=True)

    # Admin user fields
    admin_email = serializers.EmailField()
    admin_password = serializers.CharField(min_length=8, write_only=True)
    admin_first_name = serializers.CharField(max_length=150)
    admin_last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    admin_phone = serializers.CharField(max_length=30, required=False, allow_blank=True)

    def validate_subdomain(self, value):
        if Tenant.objects.filter(subdomain=value).exists():
            raise serializers.ValidationError("This subdomain is already taken.")
        return value

    def validate_business_type_id(self, value):
        if not BusinessType.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("Invalid business type.")
        return value

    def validate_country_id(self, value):
        if not Country.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError("Invalid country.")
        return value

    def validate_admin_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        return attrs

    def create(self, validated_data):
        # Create tenant
        tenant = Tenant.objects.create(
            name=validated_data['company_name'],
            subdomain=validated_data['subdomain'],
            business_type_id=validated_data['business_type_id'],
            country_id=validated_data['country_id'],
            logo_url=validated_data.get('logo_url', ''),
            trial_end_date=timezone.now() + timedelta(days=14),
        )

        # Create main branch
        main_branch = TenantBranch.objects.create(
            tenant=tenant,
            name='Main Branch',
            is_main=True,
            is_active=True,
        )

        # Create admin user
        admin_user = User.objects.create_user(
            username=validated_data['admin_email'],
            email=validated_data['admin_email'],
            password=validated_data['admin_password'],
            first_name=validated_data['admin_first_name'],
            last_name=validated_data.get('admin_last_name', ''),
            tenant=tenant,
            is_active=True,
        )

        # Create user profile
        profile = UserProfile.objects.create(
            user=admin_user,
            tenant=tenant,
            full_name=f"{validated_data['admin_first_name']} {validated_data.get('admin_last_name', '')}".strip(),
            phone=validated_data.get('admin_phone', ''),
        )

        # Assign TENANT_ADMIN role
        tenant_admin_role, _ = Role.objects.get_or_create(
            code='TENANT_ADMIN',
            defaults={
                'name': 'Tenant Administrator',
                'description': 'Full access to tenant resources',
            }
        )
        profile.roles.add(tenant_admin_role)

        # Assign to main branch
        UserBranchAssignment.objects.create(
            profile=profile,
            branch=main_branch,
            is_active=True,
        )

        # Send verification email
        self._send_verification_email(admin_user)

        return {
            'tenant': tenant,
            'user': admin_user,
            'profile': profile,
        }

    def _send_verification_email(self, user):
        """Create verification token and send email."""
        token = secrets.token_urlsafe(32)
        EmailVerification.objects.create(
            user=user,
            token=token,
            expires_at=timezone.now() + timedelta(hours=24),
        )

        # TODO: Implement actual email sending with proper template
        # For now, just print the verification link
        verification_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"
        print(f"Verification URL for {user.email}: {verification_url}")


class LoginSerializer(serializers.Serializer):
    """Authenticate user and return JWT tokens."""
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        # Try to find user by email
        try:
            user_obj = User.objects.get(email=email)
            username = user_obj.username
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid credentials.')

        # Check if user is active
        if not user_obj.is_active:
            raise serializers.ValidationError('Account is disabled.')

        # Check if profile is locked
        if hasattr(user_obj, 'profile') and user_obj.profile.is_locked:
            raise serializers.ValidationError(
                'Account is locked due to too many failed attempts. Try again later.'
            )

        # Authenticate
        user = authenticate(username=username, password=password)
        if not user:
            # Record failed login attempt
            if hasattr(user_obj, 'profile'):
                user_obj.profile.record_failed_login()
            raise serializers.ValidationError('Invalid credentials.')

        # Record successful login
        request = self.context.get('request')
        ip_address = request.META.get('REMOTE_ADDR', '0.0.0.0') if request else '0.0.0.0'
        if hasattr(user, 'profile'):
            user.profile.record_successful_login(ip_address)

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        # Add custom claims
        refresh['tenant_id'] = str(user.tenant_id) if user.tenant_id else None
        refresh['email'] = user.email
        refresh['is_superuser'] = user.is_superuser

        return {
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_superuser': user.is_superuser,
                'tenant_id': str(user.tenant_id) if user.tenant_id else None,
            },
        }


class LogoutSerializer(serializers.Serializer):
    """Blacklist refresh token to logout."""
    refresh = serializers.CharField()

    def validate_refresh(self, value):
        try:
            token = RefreshToken(value)
            return value
        except Exception:
            raise serializers.ValidationError('Invalid refresh token.')

    def save(self):
        token = RefreshToken(self.validated_data['refresh'])
        token.blacklist()


class PasswordResetRequestSerializer(serializers.Serializer):
    """Request password reset email."""
    email = serializers.EmailField()

    def validate_email(self, value):
        try:
            self.user = User.objects.get(email=value, is_active=True)
        except User.DoesNotExist:
            # Don't reveal if user exists or not
            self.user = None
        return value

    def save(self):
        if not self.user:
            return

        # Invalidate any existing tokens
        PasswordResetToken.objects.filter(
            user=self.user,
            is_used=False,
        ).update(is_used=True)

        # Create new token
        token = secrets.token_urlsafe(32)
        PasswordResetToken.objects.create(
            user=self.user,
            token=token,
            expires_at=timezone.now() + timedelta(hours=1),
        )

        # TODO: Implement actual email sending
        reset_url = f"{settings.FRONTEND_URL}/reset-password?token={token}"
        print(f"Password reset URL for {self.user.email}: {reset_url}")


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Confirm password reset with token."""
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=8, write_only=True)
    confirm_password = serializers.CharField(min_length=8, write_only=True)

    def validate_new_password(self, value):
        validate_password(value)
        return value

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})

        try:
            self.reset_token = PasswordResetToken.objects.get(
                token=attrs['token'],
                is_used=False,
            )
        except PasswordResetToken.DoesNotExist:
            raise serializers.ValidationError({'token': 'Invalid or expired reset token.'})

        if not self.reset_token.is_valid:
            raise serializers.ValidationError({'token': 'Invalid or expired reset token.'})

        return attrs

    def save(self):
        user = self.reset_token.user
        user.set_password(self.validated_data['new_password'])
        user.save()

        # Mark token as used
        self.reset_token.is_used = True
        self.reset_token.save()

        return user


class EmailVerificationSerializer(serializers.Serializer):
    """Verify email with token."""
    token = serializers.CharField()

    def validate_token(self, value):
        try:
            self.verification = EmailVerification.objects.get(
                token=value,
                is_used=False,
            )
        except EmailVerification.DoesNotExist:
            raise serializers.ValidationError('Invalid or expired verification token.')

        if not self.verification.is_valid:
            raise serializers.ValidationError('Invalid or expired verification token.')

        return value

    def save(self):
        user = self.verification.user
        user.is_active = True
        user.save()

        # Mark token as used
        self.verification.is_used = True
        self.verification.save()

        return user


class ResendVerificationSerializer(serializers.Serializer):
    """Resend email verification."""
    email = serializers.EmailField()

    def validate_email(self, value):
        try:
            self.user = User.objects.get(email=value, is_active=False)
        except User.DoesNotExist:
            self.user = None
        return value

    def save(self):
        if not self.user:
            return

        # Invalidate existing tokens
        EmailVerification.objects.filter(
            user=self.user,
            is_used=False,
        ).update(is_used=True)

        # Create new token
        token = secrets.token_urlsafe(32)
        EmailVerification.objects.create(
            user=self.user,
            token=token,
            expires_at=timezone.now() + timedelta(hours=24),
        )

        # TODO: Implement actual email sending
        verification_url = f"{settings.FRONTEND_URL}/verify-email?token={token}"
        print(f"Verification URL for {self.user.email}: {verification_url}")


class UserProfileSerializer(serializers.ModelSerializer):
    """User profile serializer."""
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name')
    last_name = serializers.CharField(source='user.last_name')
    tenant_name = serializers.CharField(source='tenant.name', read_only=True)
    roles = serializers.StringRelatedField(many=True, read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'avatar_url', 'tenant_name', 'roles',
            'last_login_at', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'email', 'tenant_name', 'roles', 'last_login_at', 'created_at', 'updated_at']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        if user_data:
            user = instance.user
            user.first_name = user_data.get('first_name', user.first_name)
            user.last_name = user_data.get('last_name', user.last_name)
            user.save()

        return super().update(instance, validated_data)


class UserInviteSerializer(serializers.Serializer):
    """Invite a user to the tenant."""
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    role_codes = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=[],
    )
    branch_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        default=[],
    )

    def validate_email(self, value):
        tenant = self.context['tenant']
        if User.objects.filter(email=value, tenant=tenant).exists():
            raise serializers.ValidationError("A user with this email already exists in this tenant.")
        return value

    def validate_role_codes(self, value):
        invalid_codes = []
        for code in value:
            if not Role.objects.filter(code=code, is_active=True).exists():
                invalid_codes.append(code)
        if invalid_codes:
            raise serializers.ValidationError(f"Invalid role codes: {', '.join(invalid_codes)}")
        return value

    def validate_branch_ids(self, value):
        tenant = self.context['tenant']
        invalid_ids = []
        for branch_id in value:
            if not TenantBranch.objects.filter(id=branch_id, tenant=tenant, is_active=True).exists():
                invalid_ids.append(str(branch_id))
        if invalid_ids:
            raise serializers.ValidationError(f"Invalid branch IDs: {', '.join(invalid_ids)}")
        return value

    def create(self, validated_data):
        tenant = self.context['tenant']
        request_user = self.context['request'].user

        # Generate temporary password
        temp_password = secrets.token_urlsafe(12)

        # Create user
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=temp_password,
            first_name=validated_data['first_name'],
            last_name=validated_data.get('last_name', ''),
            tenant=tenant,
            is_active=True,
        )

        # Create profile
        profile = UserProfile.objects.create(
            user=user,
            tenant=tenant,
            full_name=f"{validated_data['first_name']} {validated_data.get('last_name', '')}".strip(),
            phone=validated_data.get('phone', ''),
        )

        # Assign roles
        if validated_data.get('role_codes'):
            roles = Role.objects.filter(code__in=validated_data['role_codes'])
            profile.roles.set(roles)

        # Assign branches
        if validated_data.get('branch_ids'):
            branches = TenantBranch.objects.filter(
                id__in=validated_data['branch_ids'],
                tenant=tenant,
            )
            for branch in branches:
                UserBranchAssignment.objects.create(
                    profile=profile,
                    branch=branch,
                    is_active=True,
                )

        # Send invitation email with temporary password
        # TODO: Implement actual email sending
        print(f"Invitation for {user.email}: temp_password={temp_password}")

        return {
            'user': user,
            'profile': profile,
            'temp_password': temp_password,
        }
