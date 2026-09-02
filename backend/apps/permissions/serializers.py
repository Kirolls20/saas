from rest_framework import serializers
from .models import Role, Permission, RolePermission


# =============================================================================
#                                PERMISSIONS SERIALIZERS
# =============================================================================


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = [
            "id",
            "tenant",
            "name",
            "code",
            "description",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = [
            "id",
            "name",
            "code",
            "module",
            "description",
            "is_active",
        ]
        read_only_fields = ["id"]


class RolePermissionSerializer(serializers.ModelSerializer):
    role_detail = RoleSerializer(source="role", read_only=True)
    permission_detail = PermissionSerializer(source="permission", read_only=True)

    class Meta:
        model = RolePermission
        fields = [
            "id",
            "role",
            "role_detail",
            "permission",
            "permission_detail",
        ]
        read_only_fields = ["id"]
