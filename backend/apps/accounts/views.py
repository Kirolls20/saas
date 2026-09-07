# =============================================================================
#                              ACCOUNTS VIEWS
# =============================================================================
import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.html import strip_tags

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailVerificationToken, User, UserStatus, TenantUser
from .serializers import RegistrationSerializer 
from apps.tenants.models import Tenant, TenantStatus
from apps.platform.models import _audit


def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode()).hexdigest()


def _generate_verification_token(user):
    """Create a new verification token and return the raw value."""
    raw_token = secrets.token_urlsafe(48)
    token_hash = _hash_token(raw_token)

    # Supersede any previous unused tokens for this user so a single
    # email link stays valid. Old links then read as "invalid/expired"
    # instead of the misleading "already been used".
    EmailVerificationToken.objects.filter(
        user=user, used_at__isnull=True
    ).delete()

    EmailVerificationToken.objects.create(
        user=user,
        token_hash=token_hash,
        expires_at=timezone.now() + timedelta(hours=24),
    )
    return raw_token


def _send_verification_email(user, raw_token):
    """Send the verification email to the user."""
    frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:5173")
    verify_url = f"{frontend_url}/verify-email?token={raw_token}"

    subject = "Verify your Freebuff account"
    html_message = f"""
    <div style="font-family: -apple-system, system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="font-size: 24px; font-weight: 600; color: #1d1d1f; margin: 0;">Freebuff</h1>
      </div>
      <div style="background: #f5f5f7; border-radius: 12px; padding: 32px; text-align: center;">
        <h2 style="font-size: 20px; font-weight: 600; color: #1d1d1f; margin: 0 0 12px;">Verify your email</h2>
        <p style="font-size: 15px; color: #6e6e73; line-height: 1.5; margin: 0 0 24px;">
          Hi {user.first_name},<br><br>
          Click the button below to verify your email address and activate your account.
        </p>
        <a href="{verify_url}"
           style="display: inline-block; background: #1d1d1f; color: #fff; text-decoration: none;
                  padding: 12px 32px; border-radius: 8px; font-size: 15px; font-weight: 600;">
          Verify Email
        </a>
        <p style="font-size: 13px; color: #86868b; margin: 24px 0 0;">
          This link expires in 24 hours.<br>
          If you didn't create an account, you can safely ignore this email.
        </p>
      </div>
    </div>
    """

    plain_message = strip_tags(html_message)

    send_mail(
        subject=subject,
        message=plain_message,
        from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "kirollssabri666@gmail.com"),
        recipient_list=[user.email],
        html_message=html_message,
        fail_silently=False,
    )


class RegisterView(APIView):
    """
    POST /api/accounts/register/
    Self-service registration: creates User + Tenant (PENDING) + Role +
    TenantUser (inactive) + TenantAPIKey + default Branch + permissions,
    creates a RiskAssessment, then sends a verification email.
    
    User is created with user_status=PENDING and is_active=False.
    Tenant is created with status=PENDING.
    TenantUser is created with is_active=False.
    
    No ERP access is granted at this point.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result = serializer.save()

        user = result["user"]
        tenant = result["tenant"]

        # User lifecycle: PENDING until email is verified.
        # Django's is_active=False until email verified.
        user.user_status = UserStatus.PENDING
        user.is_active = False
        user.save(update_fields=["user_status", "is_active"])

        ip = self._get_client_ip(request)
        ua = request.META.get("HTTP_USER_AGENT", "")

        # Generate and send verification email
        raw_token = _generate_verification_token(user)
        _send_verification_email(user, raw_token)

        # Audit log
        _audit(
            action="user_registered",
            tenant=tenant,
            target_type="user",
            target_id=str(user.id),
            ip_address=ip,
            user_agent=ua,
            metadata={
                "tenant_id": str(tenant.id),
                "tenant_status": tenant.status,
                "user_status": user.user_status,
            },
        )

        return Response(
            {
                "message": "Account created. Please check your email to verify your address. Your business account is pending activation.",
                "user_id": str(user.id),
                "tenant_id": str(tenant.id),
                "tenant_name": tenant.name,
                "tenant_slug": tenant.slug,
                "api_key": result.get("api_key"),
            },
            status=status.HTTP_201_CREATED,
        )

    def _get_client_ip(self, request):
        xff = request.META.get("HTTP_X_FORWARDED_FOR")
        if xff:
            return xff.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR", "")


class CustomLoginView(APIView):
    """
    POST /api/accounts/login/
    Custom login that returns JWT tokens + user data.
    Blocks login if email is not verified.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        password = request.data.get("password", "")

        if not email or not password:
            return Response(
                {"detail": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.check_password(password):
            return Response(
                {"detail": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.is_email_verified:
            return Response(
                {
                    "detail": "Please verify your email address before signing in.",
                    "email_not_verified": True,
                    "email": user.email,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Chain 2: user_status must be ACTIVE
        if user.user_status != UserStatus.ACTIVE or not user.is_active:
            return Response(
                {
                    "detail": "Your account is not active. Please contact support.",
                    "user_not_active": True,
                    "user_status": user.user_status,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Chain 3: tenant must be in an access-granting state
        tenant_user = user.tenant_users.select_related("tenant").first()
        tenant = tenant_user.tenant if tenant_user else None

        if tenant is None:
            return Response(
                {"detail": "No tenant associated with this account."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if tenant.status not in (TenantStatus.TRIAL, TenantStatus.ACTIVE):
            return Response(
                {
                    "detail": "Your business account is pending activation. You will be able to access the ERP once your account is activated.",
                    "tenant_pending_approval": True,
                    "tenant_status": tenant.status,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # Chain 4: TenantUser membership must be active
        if not tenant_user.is_active:
            return Response(
                {
                    "detail": "Your account access is not active. Please contact support.",
                    "tenant_user_inactive": True,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # All chains passed — grant access
        refresh = RefreshToken.for_user(user)

        tenant_id = str(tenant.id)
        is_onboarding_completed = bool(tenant and tenant.onboarding_completed_at is not None)

        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "is_superuser": user.is_superuser,
                    "tenant_id": tenant_id,
                    "is_email_verified": user.is_email_verified,
                    "is_onboarding_completed": is_onboarding_completed,
                    "user_status": user.user_status,
                    "tenant_status": tenant.status,
                },
            },
            status=status.HTTP_200_OK,
        )


class SendVerificationEmailView(APIView):
    """
    POST /api/accounts/send-verification/
    Resend the verification email for the given email address.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        if not email:
            return Response(
                {"detail": "Email is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Don't reveal whether user exists
            return Response(
                {"message": "If an account with that email exists, a verification email has been sent."},
                status=status.HTTP_200_OK,
            )

        if user.is_email_verified:
            return Response(
                {"message": "This email is already verified. You can sign in."},
                status=status.HTTP_200_OK,
            )

        raw_token = _generate_verification_token(user)
        _send_verification_email(user, raw_token)

        return Response(
            {"message": "If an account with that email exists, a verification email has been sent."},
            status=status.HTTP_200_OK,
        )


class VerifyEmailView(APIView):
    """
    GET /api/accounts/verify-email/?token=<raw_token>
    Verifies the email address using the token from the email link.
    """

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        raw_token = request.query_params.get("token", "")
        if not raw_token:
            return Response(
                {"detail": "Verification token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token_hash = _hash_token(raw_token)

        # Serialize concurrent hits (React StrictMode double-fire, mail-client
        # link prefetch) so only one request consumes the token.
        with transaction.atomic():
            try:
                verification_token = EmailVerificationToken.objects.select_for_update().select_related(
                    "user"
                ).get(token_hash=token_hash)
            except EmailVerificationToken.DoesNotExist:
                return Response(
                    {"detail": "Invalid or expired verification link."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user = verification_token.user

            # Idempotent: if the email is already verified, the link has been
            # consumed successfully before (prefetch, double-click, retry) —
            # treat it as success instead of an error.
            if user.is_email_verified:
                return Response(
                    {
                        "message": "Email already verified. You can sign in.",
                        "email": user.email,
                    },
                    status=status.HTTP_200_OK,
                )

            if verification_token.is_expired:
                return Response(
                    {"detail": "This verification link has expired. Please request a new one."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if verification_token.is_used:
                return Response(
                    {"detail": "This verification link has already been used. Please request a new one."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Mark token as used
            verification_token.used_at = timezone.now()
            verification_token.save(update_fields=["used_at"])

            # Mark user's email as verified. Email ownership is now proven.
            # Does NOT grant tenant/ERP access — that happens separately
            # when the tenant is approved (manually or via low-risk auto-approve).
            user.email_verified_at = timezone.now()
            user.user_status = UserStatus.ACTIVE
            user.save(update_fields=["email_verified_at", "user_status"])

        return Response(
            {
                "message": "Email verified successfully! You can now sign in.",
                "email": user.email,
            },
            status=status.HTTP_200_OK,
        )
