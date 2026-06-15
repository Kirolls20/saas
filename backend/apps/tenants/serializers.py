from  rest_framework import serializers
from .models import Tenant,TenantDomain, TenantBranch


class TenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = ['id', 'name', 'subdomain', 'business_type', 'country', 'logo_url']
        read_only_fields = ['id', 'created_at', 'updated_at']


class TenantDomainSerializer(serializers.ModelSerializer):
    pass


class TenantBranchSerializer(serializers.ModelSerializer):
    pass


