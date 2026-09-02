from rest_framework import serializers
from apps.inventory.models.catalog import (
    Category, Brand, UnitOfMeasure, Product, ProductVariant,
    ProductUnit, ProductBarcode, ProductImage, Attribute,
    AttributeValue, ProductAttribute, VariantAttributeValue,
)

class CategorySerializer(serializers.ModelSerializer):
    children_count = serializers.IntegerField(source="children.count", read_only=True)
    class Meta:
        model = Category
        fields = ["id", "tenant", "parent", "name", "code", "description", "image", "is_active", "children_count", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "tenant", "name", "code", "description", "logo", "website", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class UnitOfMeasureSerializer(serializers.ModelSerializer):
    class Meta:
        model = UnitOfMeasure
        fields = ["id", "tenant", "name", "symbol", "precision", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductSerializer(serializers.ModelSerializer):
    category_detail = CategorySerializer(source="category", read_only=True)
    brand_detail = BrandSerializer(source="brand", read_only=True)
    base_unit_detail = UnitOfMeasureSerializer(source="base_unit", read_only=True)
    class Meta:
        model = Product
        fields = ["id", "tenant", "category", "category_detail", "brand", "brand_detail", "sku", "name", "description", "product_type", "base_unit", "base_unit_detail", "track_stock", "allow_negative_stock", "is_purchasable", "is_sellable", "is_service", "weight", "volume", "minimum_stock", "maximum_stock", "reorder_level", "image", "metadata", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductVariantSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product", read_only=True)
    class Meta:
        model = ProductVariant
        fields = ["id", "tenant", "product", "product_detail", "sku", "name", "description", "weight", "metadata", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductUnitSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product", read_only=True)
    unit_detail = UnitOfMeasureSerializer(source="unit", read_only=True)
    class Meta:
        model = ProductUnit
        fields = ["id", "tenant", "product", "product_detail", "unit", "unit_detail", "conversion_to_base", "barcode", "is_base", "purchase_allowed", "sale_allowed", "stock_allowed", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductBarcodeSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product_unit.product", read_only=True)
    class Meta:
        model = ProductBarcode
        fields = ["id", "tenant", "product_unit", "variant", "barcode", "barcode_type", "is_primary", "is_active", "product_detail", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "tenant", "product", "variant", "image", "alt_text", "is_primary", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class AttributeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attribute
        fields = ["id", "tenant", "name", "code", "is_variant_attribute", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class AttributeValueSerializer(serializers.ModelSerializer):
    attribute_detail = AttributeSerializer(source="attribute", read_only=True)
    class Meta:
        model = AttributeValue
        fields = ["id", "tenant", "attribute", "attribute_detail", "value", "code", "is_active", "sort_order", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class ProductAttributeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductAttribute
        fields = ["id", "tenant", "product", "attribute", "attribute_value", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

class VariantAttributeValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = VariantAttributeValue
        fields = ["id", "tenant", "variant", "attribute", "attribute_value", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
