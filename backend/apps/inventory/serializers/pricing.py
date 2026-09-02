from rest_framework import serializers
from apps/inventory/models.pricing import (
    PriceList, ProductPrice, TaxCategory, TaxRate, ProductTaxCategory, Discount, )

class PriceListSerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceList
        fields = [
            "id", "tenant", "name", "code", "price_type",
            "branch", "currency", "is_tax_inclusive", "priority",
            "valid_from", "valid_to", "is_default", "is_active",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductPrice
        fields = [
            "id", "tenant", "price_list", "product_unit",
            "price", "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class TaxCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TaxCategory
        fields = [
            "id", "tenant", "name", "code",
            "description", "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class TaxRateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaxRate
        fields = [
            "id", "tenant", "tax_category", "rate",
            "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductTaxCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductTaxCategory
        fields = [
            "id", "tenant", "product", "tax_category",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class DiscountSerializer(serializers.ModelSerializer):
    class Meta:
        model = Discount
        fields = [
            "id", "tenant", "name", "code", "discount_type",
            "value", "scope", "category", "product", "branch",
            "priority", "valid_from", "valid_to", "is_active",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
