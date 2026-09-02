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
