# catalog.py        -> product definitions

from decimal import Decimal

from django.db import models
from django.core.validators import MinValueValidator

from apps.core.models import TenantAwareModel, UUIDModel


class Category(TenantAwareModel):
    """
    Hierarchical product category.

    Example:
        Food
        ├── Drinks
        │   ├── Cola
        │   └── Juice
        └── Meals
            ├── Pizza
            └── Burger
    """
    parent = models.ForeignKey(
        'self',
        on_delete=models.PROTECT,
        related_name='children',
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="inventory/categories/", blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'inventory_category'
        ordering = ['name']
        indexes = [
            models.Index(fields=["tenant", "parent"], name="idx_category_tenant_parent"),
            models.Index(fields=["tenant", "is_active"], name="idx_category_tenant_active"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_category_tenant_code",
            ),
        ]

    def __str__(self):
        return self.name


class Brand(TenantAwareModel):
    """
    Product brand.

    Examples:
        Coca-Cola
        Samsung
        Nike
    """
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to="inventory/brands/", null=True, blank=True)
    website = models.URLField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'inventory_brand'
        ordering = ["name"]
        indexes = [
            models.Index(fields=["tenant", "is_active"], name="idx_brand_tenant_active"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_brand_tenant_code",
            ),
        ]

    def __str__(self):
        return self.name


class UnitOfMeasure(TenantAwareModel):
    """
    Global unit definition.

    Examples:
        Piece
        Kilogram
        Gram
        Liter
        Milliliter
        Box
        Pack
        Bottle
    """
    name = models.CharField(max_length=100)
    symbol = models.CharField(max_length=20)
    precision = models.PositiveSmallIntegerField(default=3)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_unit_of_measure"
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "symbol"],
                name="uq_unit_tenant_symbol",
            ),
        ]

    def __str__(self):
        return f"{self.name} ({self.symbol})"


class Product(TenantAwareModel):
    """
    Core product.

    Product represents the logical item.
    Stock, prices and costs are handled by separate models.
    """
    class ProductType(models.TextChoices):
        SIMPLE = "simple", "Simple"
        VARIANT = "variant", "Variant"
        COMPOSITE = "composite", "Composite"
        RECIPE = "recipe", "Recipe"
        SERVICE = "service", "Service"
        MODIFIER = "modifier", "Modifier"
        BUNDLE = "bundle", "Bundle"

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='products',
    )
    brand = models.ForeignKey(
        Brand,
        on_delete=models.SET_NULL,
        related_name='products_brand',
        null=True,
        blank=True,
    )
    sku = models.CharField(max_length=100)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    product_type = models.CharField(
        max_length=20,
        choices=ProductType.choices,
        default=ProductType.SIMPLE,
    )
    base_unit = models.ForeignKey(
        UnitOfMeasure,
        on_delete=models.PROTECT,
        related_name="base_products",
    )

    # Inventory Behavior
    track_stock = models.BooleanField(default=True)
    allow_negative_stock = models.BooleanField(default=False)

    # Business capabilities
    is_purchasable = models.BooleanField(default=True)
    is_sellable = models.BooleanField(default=True)
    is_service = models.BooleanField(default=False)

    # Physical properties
    weight = models.DecimalField(
        max_digits=15, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(0)],
    )
    volume = models.DecimalField(
        max_digits=15, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(0)],
    )

    # Inventory defaults.
    # Warehouse-specific rules can override these.
    minimum_stock = models.DecimalField(
        max_digits=18, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )
    maximum_stock = models.DecimalField(
        max_digits=18, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(0)],
    )
    reorder_level = models.DecimalField(
        max_digits=18, decimal_places=6, default=0,
        validators=[MinValueValidator(0)],
    )

    image = models.ImageField(upload_to="inventory/products/", null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_product"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["tenant", "category"], name="idx_product_tenant_category"),
            models.Index(fields=["tenant", "is_active"], name="idx_product_tenant_active"),
            models.Index(fields=["tenant", "product_type"], name="idx_product_tenant_type"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "sku"],
                name="uq_product_tenant_sku",
            ),
            models.CheckConstraint(
                check=models.Q(maximum_stock__isnull=True) | models.Q(maximum_stock__gte=models.F("minimum_stock")),
                name="ck_product_max_stock_gte_min_stock",
            ),
        ]

    def __str__(self):
        return f"{self.sku} - {self.name}"


class ProductVariant(TenantAwareModel):
    """
    Variant of a product.

    Example:

        T-Shirt
        ├── Small / Black
        ├── Medium / Black
        └── Large / Black
    """
    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name="variants",
    )
    sku = models.CharField(max_length=100)
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    weight = models.DecimalField(
        max_digits=15, decimal_places=6, null=True, blank=True,
        validators=[MinValueValidator(0)],
    )
    metadata = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_product_variant"
        ordering = ["name"]
        indexes = [
            models.Index(fields=["tenant", "product"], name="idx_variant_tenant_product"),
            models.Index(fields=["tenant", "is_active"], name="idx_variant_tenant_active"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "sku"],
                name="uq_variant_tenant_sku",
            ),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.name}"


class ProductUnit(TenantAwareModel):
    """
    Defines how a particular product can be purchased,
    sold or stocked using different units.

    Example:

        Coca-Cola
        Base unit = Piece

        Box  = 24 Pieces
        Pack = 6 Pieces
    """
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='units',
    )
    unit = models.ForeignKey(
        UnitOfMeasure,
        on_delete=models.PROTECT,
        related_name="product_units",
    )
    conversion_to_base = models.DecimalField(
        max_digits=18, decimal_places=6,
        validators=[MinValueValidator(Decimal("0.000001"))],
        help_text="Must be > 0. For the base unit itself this must equal 1.",
    )
    barcode = models.CharField(max_length=100, blank=True)
    is_base = models.BooleanField(default=False)
    purchase_allowed = models.BooleanField(default=True)
    sale_allowed = models.BooleanField(default=True)
    stock_allowed = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_product_unit"
        indexes = [
            models.Index(fields=["tenant", "product"], name="idx_product_unit_tenant_product"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "product", "unit"],
                name="uq_product_unit_tenant_product_unit",
            ),
            # Only one base unit per product.
            models.UniqueConstraint(
                fields=["tenant", "product"],
                condition=models.Q(is_base=True),
                name="uq_product_unit_one_base_per_product",
            ),
        ]

    def __str__(self):
        return f"{self.product.name} - {self.unit.symbol}"


class ProductBarcode(TenantAwareModel):
    """
    A product can have multiple barcodes.

    Useful for:
        EAN
        UPC
        Internal barcode
        Supplier barcode
        PLU
        Weighted barcode
    """

    class BarcodeType(models.TextChoices):
        EAN = "ean", "EAN"
        UPC = "upc", "UPC"
        GTIN = "gtin", "GTIN"
        PLU = "plu", "PLU"
        INTERNAL = "internal", "Internal"
        SUPPLIER = "supplier", "Supplier"
        WEIGHTED = "weighted", "Weighted"
        OTHER = "other", "Other"

    # NOTE: `product` was dropped in favor of deriving it from `product_unit.product`.
    # Keeping both invited drift (barcode.product != barcode.product_unit.product).
    product_unit = models.ForeignKey(
        ProductUnit,
        on_delete=models.CASCADE,
        related_name='barcodes',
    )
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name='barcodes',
        null=True,
        blank=True,
    )
    barcode = models.CharField(max_length=100)
    barcode_type = models.CharField(
        max_length=20,
        choices=BarcodeType.choices,
        default=BarcodeType.INTERNAL,
    )
    is_primary = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_product_barcode"
        indexes = [
            models.Index(fields=["tenant", "product_unit"], name="idx_barcode_tenant_prodenit"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "barcode"],
                name="uq_barcode_tenant_value",
            ),
        ]

    def __str__(self):
        return self.barcode

    @property
    def product(self):
        return self.product_unit.product


class ProductImage(TenantAwareModel):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images",
    )
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="images",
        null=True,
        blank=True,
    )
    image = models.ImageField(upload_to="inventory/products/gallery/")
    alt_text = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)

    class Meta:
        db_table = "inventory_product_image"
        indexes = [
            models.Index(fields=["tenant", "product"], name="idx_product_image_tenant_product"),
        ]
        constraints = [
            # One primary image per (product, variant) pairing. NULLS are distinct per-row
            # in Postgres, so this still allows one primary product-level image (variant=NULL)
            # plus one primary image per variant.
            models.UniqueConstraint(
                fields=["tenant", "product", "variant"],
                condition=models.Q(is_primary=True),
                name="uq_product_image_one_primary",
            ),
        ]


class Attribute(TenantAwareModel):
    """
    Defines an attribute that can be used by products/variants.

    Examples:
        Color
        Size
        Material
        Flavor
        Capacity
    """
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50)
    is_variant_attribute = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_attribute"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_attribute_tenant_code",
            ),
        ]

    def __str__(self):
        return self.name


class AttributeValue(TenantAwareModel):
    """
    Possible values for an attribute.

    Example:

        Color
        ├── Black
        ├── White
        └── Red
    """
    attribute = models.ForeignKey(
        Attribute,
        on_delete=models.CASCADE,
        related_name="values",
    )
    value = models.CharField(max_length=100)
    code = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_attribute_value"
        ordering = ["sort_order", "value"]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "attribute", "code"],
                name="uq_attribute_value_code",
            ),
            models.UniqueConstraint(
                fields=["tenant", "attribute", "value"],
                name="uq_attribute_value_value",
            ),
        ]

    def __str__(self):
        return self.value

# store general data 
class ProductAttribute(TenantAwareModel):
    """
    Assigns an attribute/value to a product.

    Example:

        Product: T-Shirt
        Attribute: Material
        Value: Cotton
    """
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="attributes",
    )
    attribute = models.ForeignKey(
        Attribute,
        on_delete=models.CASCADE,
        related_name="product_attributes",
    )
    attribute_value = models.ForeignKey(
        AttributeValue,
        on_delete=models.PROTECT,
        related_name="product_attributes",
    )

    class Meta:
        db_table = "inventory_product_attribute"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "product", "attribute"],
                name="uq_product_attribute_once",
            ),
        ]


class VariantAttributeValue(TenantAwareModel):
    """
    Assigns an attribute value to a specific variant.

    Example:

        Variant:
            T-Shirt / Medium / Black

        Attributes:
            Size  → Medium
            Color → Black
    """
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="attribute_values",
    )
    attribute = models.ForeignKey(
        Attribute,
        on_delete=models.CASCADE,
        related_name="variant_attributes",
    )
    attribute_value = models.ForeignKey(
        AttributeValue,
        on_delete=models.PROTECT,
        related_name="variant_attributes",
    )

    class Meta:
        db_table = "inventory_variant_attribute_value"
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "variant", "attribute"],
                name="uq_variant_attribute_once",
            ),
        ]

    def __str__(self):
        return (
            f"{self.variant} - "
            f"{self.attribute.name}: "
            f"{self.attribute_value.value}"
        )

