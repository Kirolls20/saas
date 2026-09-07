import hashlib
import secrets
from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify
import uuid

from rest_framework import serializers
from .models import User, TenantUser, UserSession, LoginAttempt


# =============================================================================
#                                ACCOUNTS SERIALIZERS
# =============================================================================


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "phone",
            "avatar",
            "job_title",
            "is_active",
            "is_staff",
            "is_superuser",
            "email_verified_at",
            "last_login_ip",
            "last_password_change",
            "preferred_language",
            "preferred_timezone",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "email_verified_at", "last_login_ip", "last_password_change"]


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "password",
        ]
        read_only_fields = ["id"]

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


# =============================================================================
#                          REGISTRATION SERIALIZER
# =============================================================================

# Default permissions to assign to the Owner role.
# Organized by module for clarity.
DEFAULT_PERMISSIONS = [
    # Dashboard
    {"code": "dashboard.view", "name": "View Dashboard", "module": "dashboard"},
    # Products
    {"code": "products.view", "name": "View Products", "module": "products"},
    {"code": "products.create", "name": "Create Products", "module": "products"},
    {"code": "products.update", "name": "Update Products", "module": "products"},
    {"code": "products.delete", "name": "Delete Products", "module": "products"},
    # Inventory
    {"code": "inventory.view", "name": "View Inventory", "module": "inventory"},
    {"code": "inventory.adjust", "name": "Adjust Inventory", "module": "inventory"},
    {"code": "inventory.transfer", "name": "Transfer Inventory", "module": "inventory"},
    # Orders / POS
    {"code": "orders.view", "name": "View Orders", "module": "orders"},
    {"code": "orders.create", "name": "Create Orders", "module": "orders"},
    {"code": "orders.cancel", "name": "Cancel Orders", "module": "orders"},
    {"code": "orders.refund", "name": "Refund Orders", "module": "orders"},
    # Customers
    {"code": "customers.view", "name": "View Customers", "module": "customers"},
    {"code": "customers.create", "name": "Create Customers", "module": "customers"},
    {"code": "customers.update", "name": "Update Customers", "module": "customers"},
    {"code": "customers.delete", "name": "Delete Customers", "module": "customers"},
    # Suppliers
    {"code": "suppliers.view", "name": "View Suppliers", "module": "suppliers"},
    {"code": "suppliers.create", "name": "Create Suppliers", "module": "suppliers"},
    {"code": "suppliers.update", "name": "Update Suppliers", "module": "suppliers"},
    {"code": "suppliers.delete", "name": "Delete Suppliers", "module": "suppliers"},
    # Reports
    {"code": "reports.view", "name": "View Reports", "module": "reports"},
    {"code": "reports.export", "name": "Export Reports", "module": "reports"},
    # Users
    {"code": "users.view", "name": "View Users", "module": "users"},
    {"code": "users.create", "name": "Invite Users", "module": "users"},
    {"code": "users.update", "name": "Update Users", "module": "users"},
    {"code": "users.delete", "name": "Remove Users", "module": "users"},
    # Settings
    {"code": "settings.view", "name": "View Settings", "module": "settings"},
    {"code": "settings.update", "name": "Update Settings", "module": "settings"},
    # Billing
    {"code": "billing.view", "name": "View Billing", "module": "billing"},
    {"code": "billing.manage", "name": "Manage Billing", "module": "billing"},
    # Branches
    {"code": "branches.view", "name": "View Branches", "module": "branches"},
    {"code": "branches.create", "name": "Create Branches", "module": "branches"},
    {"code": "branches.update", "name": "Update Branches", "module": "branches"},
    {"code": "branches.delete", "name": "Delete Branches", "module": "branches"},
]


class RegistrationSerializer(serializers.Serializer):
    """
    Self-service registration: creates User + Tenant(PENDING) + Role(owner) +
    TenantUser(inactive) + TenantAPIKey + default Branch + all Permissions
    in a single atomic transaction.
    
    Tenant status is PENDING — no ERP access is granted until the tenant
    is approved (auto or manual).
    TenantUser is created inactive — membership is not active until approval.
    """

    # Account fields
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)

    # Business fields
    tenant_name = serializers.CharField(max_length=155, source="company_name")
    business_type = serializers.SlugField(max_length=120)
    country = serializers.CharField(max_length=12)

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_business_type(self, value):
        from apps.tenants.models import BusinessType
        if not BusinessType.objects.filter(slug=value, is_active=True).exists():
            raise serializers.ValidationError(
                f"Business type '{value}' is not valid. "
                f"Valid options: {list(BusinessType.objects.filter(is_active=True).values_list('slug', flat=True))}"
            )
        return value

    def validate_country(self, value):
        from apps.settings_app.models import Country
        if not Country.objects.filter(country_code=value).exists():
            raise serializers.ValidationError(
                f"Country code '{value}' is not valid."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):
        from apps.tenants.models import BusinessType, Tenant, Branch, TenantAPIKey
        from apps.settings_app.models import Country
        from apps.permissions.models import Role, Permission, RolePermission
        from apps.saas_billing.models import Plan, Subscription, SubscriptionStatus

        company_name = validated_data["company_name"]
        business_type_slug = validated_data["business_type"]
        country_code = validated_data["country"]

        # ------------------------------------------------------------------
        # 1. Create User
        # ------------------------------------------------------------------
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
        )

        # ------------------------------------------------------------------
        # 2. Look up related objects
        # ------------------------------------------------------------------
        business_type = BusinessType.objects.get(slug=business_type_slug)
        country = Country.objects.get(country_code=country_code)

        # ------------------------------------------------------------------
        # 3. Generate unique slug and code
        # ------------------------------------------------------------------
        base_slug = slugify(company_name)
        slug = base_slug
        counter = 1
        while Tenant.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1

        code = uuid.uuid4().hex[:8].upper()

        # ------------------------------------------------------------------
        # 4. Create Tenant
        # ------------------------------------------------------------------
        tenant = Tenant.objects.create(
            name=company_name,
            slug=slug,
            code=code,
            business_type=business_type,
            country=country,
            email=validated_data["email"],
            # Tenant starts PENDING — no ERP access until approval.
            status="pending",
        )

        # ------------------------------------------------------------------
        # 5. Create Owner Role
        # ------------------------------------------------------------------
        role = Role.objects.create(
            tenant=tenant,
            name="Owner",
            code="owner",
            description="Full access to all tenant resources.",
        )

        # ------------------------------------------------------------------
        # 6. Create TenantUser (link user → tenant → owner role, inactive)
        # ------------------------------------------------------------------
        TenantUser.objects.create(
            tenant=tenant,
            user=user,
            role=role,
            # Membership is inactive until tenant is approved.
            is_active=False,
        )

        # ------------------------------------------------------------------
        # 7. Assign ALL permissions to the Owner role
        # ------------------------------------------------------------------
        perm_objects = []
        for perm_def in DEFAULT_PERMISSIONS:
            perm, _ = Permission.objects.get_or_create(
                code=perm_def["code"],
                defaults={
                    "name": perm_def["name"],
                    "module": perm_def["module"],
                },
            )
            perm_objects.append(perm)

        role_perms = [
            RolePermission(role=role, permission=p) for p in perm_objects
        ]
        RolePermission.objects.bulk_create(role_perms, ignore_conflicts=True)

        # ------------------------------------------------------------------
        # 8. Create default Branch ("Main Branch")
        # ------------------------------------------------------------------
        branch = Branch.objects.create(
            tenant=tenant,
            name="Main Branch",
            code="MAIN",
            city=country.country_name if hasattr(country, "country_name") else "",
            is_active=True,
        )

        # ------------------------------------------------------------------
        # 9. Create TenantAPIKey
        # ------------------------------------------------------------------
        raw_api_key = secrets.token_urlsafe(32)
        key_hash = hashlib.sha256(raw_api_key.encode()).hexdigest()
        key_prefix = raw_api_key[:12]

        api_key = TenantAPIKey.objects.create(
            tenant=tenant,
            name="Default API Key",
            key_prefix=key_prefix,
            key_hash=key_hash,
            is_active=True,
        )

        # # ------------------------------------------------------------------
        # # 10. Create trial Subscription (auto-find or create trial plan)
        # # ------------------------------------------------------------------
        # from apps.settings_app.models import Currency
        # default_currency, _ = Currency.objects.get_or_create(
        #     code="EGP",
        #     defaults={"name": "Egyptian Pound", "symbol": "E£", "decimal_places": 2},
        # )

        # trial_plan, _ = Plan.objects.get_or_create(
        #     code="trial",
        #     defaults={
        #         "name": "Free Trial",
        #         "description": "14-day free trial with full access to all features.",
        #         "price": 0,
        #         "currency": default_currency,
        #         "billing_cycle": "monthly",
        #         "trial_days": 14,
        #         "max_users": 5,
        #         "max_branches": 3,
        #         "max_pos_terminals": 2,
        #         "max_products": 500,
        #         "features": {},
        #         "limits": {},
        #         "is_active": True,
        #     },
        # )

        # now = timezone.now()
        # Subscription.objects.create(
        #     tenant=tenant,
        #     plan=trial_plan,
        #     status=SubscriptionStatus.Trialing,
        #     starts_at=now,
        #     trial_ends_at=now + timedelta(days=trial_plan.trial_days),
        #     auto_renew=False,
        # )

        # # ------------------------------------------------------------------
        # # 11. Create default TenantDomain
        # # ------------------------------------------------------------------
        # from apps.tenants.models import TenantDomain
        # TenantDomain.objects.create(
        #     tenant=tenant,
        #     domain=f"{slug}.freebuff.com",
        #     is_primary=True,
        #     is_active=True,
        # )
    
        return {
            "user": user,
            "tenant": tenant,
            "api_key": raw_api_key,
            "branch": branch,
        }


class TenantUserSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source="user", read_only=True)
    role_detail = serializers.StringRelatedField(source="role", read_only=True)

    class Meta:
        model = TenantUser
        fields = [
            "id",
            "tenant",
            "user",
            "user_detail",
            "role",
            "role_detail",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class UserSessionSerializer(serializers.ModelSerializer):
    is_revoked = serializers.BooleanField(read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = UserSession
        fields = [
            "id",
            "tenant",
            "user",
            "token",
            "ip_address",
            "device",
            "user_agent",
            "expires_at",
            "created_at",
            "revoked_at",
            "is_revoked",
            "is_expired",
            "is_active",
        ]
        read_only_fields = ["id", "created_at", "revoked_at"]


class LoginAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginAttempt
        fields = [
            "id",
            "user",
            "email",
            "ip_address",
            "success",
            "failure_reason",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]
