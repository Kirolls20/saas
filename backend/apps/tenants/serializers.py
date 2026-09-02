from rest_framework import serializers
from .models import (
    BusinessType,
    Tenant,
    TenantDomain,
    Branch,
    WarehouseType,
    Warehouse,
    TenantInvitation,
    TenantAPIKey,
    TenantUserBranch,
)


# =============================================================================
#                                TENANT SERIALIZERS
# =============================================================================


class BusinessTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessType
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "is_active",
        ]
        read_only_fields = ["id"]


class TenantSerializer(serializers.ModelSerializer):
    business_type_detail = BusinessTypeSerializer(source="business_type", read_only=True)

    class Meta:
        model = Tenant
        fields = [
            "id",
            "name",
            "slug",
            "code",
            "legal_name",
            "business_type",
            "business_type_detail",
            "tax_id",
            "phone",
            "email",
            "website",
            "address",
            "country",
            "city",
            "postal_code",
            "timezone",
            "currency",
            "language",
            "date_format",
            "time_format",
            "logo",
            "status",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class TenantDomainSerializer(serializers.ModelSerializer):
    class Meta:
        model = TenantDomain
        fields = [
            "id",
            "tenant",
            "domian",
            "is_primary",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = [
            "id",
            "tenant",
            "name",
            "code",
            "phone",
            "email",
            "address",
            "city",
            "timezone",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WarehouseTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = WarehouseType
        fields = [
            "id",
            "tenant",
            "name",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class WarehouseSerializer(serializers.ModelSerializer):
    branch_detail = BranchSerializer(source="branch", read_only=True)
    warehouse_type_detail = WarehouseTypeSerializer(source="warehouse_type", read_only=True)

    class Meta:
        model = Warehouse
        fields = [
            "id",
            "tenant",
            "branch",
            "branch_detail",
            "name",
            "code",
            "warehouse_type",
            "warehouse_type_detail",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class TenantInvitationSerializer(serializers.ModelSerializer):
    invited_by_detail = serializers.StringRelatedField(source="invited_by", read_only=True)

    class Meta:
        model = TenantInvitation
        fields = [
            "id",
            "tenant",
            "email",
            "token_hash",
            "expires_at",
            "accepted_at",
            "invited_by",
            "invited_by_detail",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "token_hash", "accepted_at"]


class TenantAPIKeySerializer(serializers.ModelSerializer):
    class Meta:
        model = TenantAPIKey
        fields = [
            "id",
            "tenant",
            "name",
            "key_prefix",
            "key_hash",
            "last_used_at",
            "expires_at",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "key_hash", "key_prefix", "last_used_at"]


class TenantUserBranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = TenantUserBranch
        fields = [
            "id",
            "tenant",
            "tenant_user",
            "branch",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


# Keep backward-compatible alias
TenantBranchSerializer = BranchSerializer
