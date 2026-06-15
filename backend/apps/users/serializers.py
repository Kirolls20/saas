from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, UserProfile, Role
from apps.tenants.models import Tenant


class UserSerializer(serializers.ModelSerializer):
    """Basic user serializer."""
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'is_active', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class RoleSerializer(serializers.ModelSerializer):
    """Role serializer."""
    class Meta:
        model = Role
        fields = ['id', 'code', 'name', 'description', 'is_active']
        read_only_fields = ['id']
