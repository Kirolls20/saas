from rest_framework import serializers
from .models import Plan, Subscription


# =============================================================================
#                                SAAS BILLING SERIALIZERS
# =============================================================================


class PlanSerializer(serializers.ModelSerializer):
    currency_detail = serializers.StringRelatedField(source="currency", read_only=True)

    class Meta:
        model = Plan
        fields = [
            "id",
            "name",
            "code",
            "description",
            "price",
            "currency",
            "currency_detail",
            "billing_cycle",
            "trial_days",
            "max_users",
            "max_branches",
            "max_pos_terminals",
            "max_products",
            "features",
            "limits",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_detail = PlanSerializer(source="plan", read_only=True)

    class Meta:
        model = Subscription
        fields = [
            "id",
            "tenant",
            "plan",
            "plan_detail",
            "status",
            "starts_at",
            "ends_at",
            "trial_ends_at",
            "auto_renew",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
