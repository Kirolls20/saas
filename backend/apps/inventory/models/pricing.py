# pricing.py        -> price lists, discounts, tax

from decimal import Decimal

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

from apps.core.models import TenantAwareModel
from apps.inventory.models.catalog import Product, ProductUnit, Category


class PriceList(TenantAwareModel):
    """
    A named set of prices.

    Example:
        Dine-In        (branch=None,        priority=0, default)
        Delivery       (branch=None,        priority=0)
        Downtown VIP   (branch=Downtown,     priority=10)

    `branch=None` means the list applies to all branches unless a
    higher-priority, branch-specific list also matches. Resolution
    order at lookup time: highest `priority` first, branch-specific
    before global.
    """
    class PriceType(models.TextChoices):
        DINE_IN = "dine_in", "Dine-In"
        TAKEAWAY = "takeaway", "Takeaway"
        DELIVERY = "delivery", "Delivery"
        ONLINE = "online", "Online"
        CUSTOM = "custom", "Custom"

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=50)
    price_type = models.CharField(
        max_length=20,
        choices=PriceType.choices,
        default=PriceType.RETAIL,
    )
    branch = models.ForeignKey(
        "tenants.Branch",
        on_delete=models.CASCADE,
        related_name="price_lists",
        null=True,
        blank=True,
        help_text="Null = applies to all branches.",
    )
    currency = models.ForeignKey(
        "settings_app.Currency",
        on_delete=models.SET_NULL,
        related_name="prices"
    )
    is_tax_inclusive = models.BooleanField(
        default=False,
        help_text="Whether prices stored in this list already include tax.",
    )
    priority = models.PositiveSmallIntegerField(
        default=0,
        help_text="Higher priority wins when multiple lists match the same lookup.",
    )
    valid_from = models.DateTimeField(null=True, blank=True)
    valid_to = models.DateTimeField(null=True, blank=True)
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "pricing_price_list"
        ordering = ["-priority", "name"]
        indexes = [
            models.Index(fields=["tenant", "branch"], name="idx_price_list_tenant_branch"),
            models.Index(fields=["tenant", "is_active"], name="idx_price_list_tenant_active"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_price_list_tenant_code",
            ),
            # Only guards branch-specific defaults: NULLs are distinct per row
            # in Postgres, so multiple branch=NULL rows with is_default=True
            # will NOT collide here. Enforcing a single global default needs
            # an application-level check (e.g. in clean() or a service layer).
            models.UniqueConstraint(
                fields=["tenant", "branch"],
                condition=models.Q(is_default=True),
                name="uq_price_list_one_default_per_branch",
            ),
            models.CheckConstraint(
                check=models.Q(valid_to__isnull=True) | models.Q(valid_from__isnull=True) | models.Q(valid_to__gte=models.F("valid_from")),
                name="ck_price_list_valid_to_gte_valid_from",
            ),
        ]

    def __str__(self):
        return self.name


class ProductPrice(TenantAwareModel):
    """
    The price of a specific sellable unit within a price list.

    Example:
        Price List: Dine-In
        Product Unit: Coca-Cola / Piece  -> 15.00
        Product Unit: Coca-Cola / Box    -> 330.00
    """
    price_list = models.ForeignKey(
        PriceList,
        on_delete=models.CASCADE,
        related_name="prices",
    )
    product_unit = models.ForeignKey(
        ProductUnit,
        on_delete=models.CASCADE,
        related_name="prices",
    )
    price = models.DecimalField(
        max_digits=18, decimal_places=6,
        validators=[MinValueValidator(0)],
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "pricing_product_price"
        indexes = [
            models.Index(fields=["tenant", "product_unit"], name="idx_product_price_tenant_unit"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "price_list", "product_unit"],
                name="uq_product_price_tenant_list_unit",
            ),
        ]

    def __str__(self):
        return f"{self.price_list.name} - {self.product_unit} - {self.price}"


class TaxCategory(TenantAwareModel):
    """
    Groups products under a tax treatment.

    Examples:
        Standard
        Zero-Rated
        Exempt
    """
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=50)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "pricing_tax_category"
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_tax_category_tenant_code",
            ),
        ]

    def __str__(self):
        return self.name


class TaxRate(TenantAwareModel):
    """
    A rate under a tax category, valid for a period.

    Example:
        Standard  -> 14%   (2020-01-01 -> present)
        Standard  -> 10%   (2016-01-01 -> 2019-12-31)
    """
    tax_category = models.ForeignKey(
        TaxCategory,
        on_delete=models.CASCADE,
        related_name="rates",
    )
    rate = models.DecimalField(
        max_digits=5, decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Percentage, e.g. 14.00 for 14%.",
    )

    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "pricing_tax_rate"
        ordering = ["-effective_from"]
        indexes = [
            models.Index(fields=["tenant", "tax_category"], name="idx_tax_rate_tenant_category"),
        ]
        constraints = [
            models.CheckConstraint(
                check=models.Q(effective_to__isnull=True) | models.Q(effective_to__gte=models.F("effective_from")),
                name="ck_tax_rate_effective_to_gte_from",
            ),
        ]
        # NOTE: overlapping date ranges for the same tax_category aren't
        # blocked at the DB level (would need an exclusion constraint via
        # django.contrib.postgres.constraints.ExclusionConstraint). Rate
        # lookup at sale time should pick the latest effective_from <= today.

    def __str__(self):
        return f"{self.tax_category.name} - {self.rate}%"


class ProductTaxCategory(TenantAwareModel):
    """
    Assigns a tax category to a product. One-to-one: a product
    belongs to exactly one tax category (or none, meaning untaxed).
    """
    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name="tax_category_assignment",
    )
    tax_category = models.ForeignKey(
        TaxCategory,
        on_delete=models.PROTECT,
        related_name="products",
    )

    class Meta:
        db_table = "pricing_product_tax_category"

    def __str__(self):
        return f"{self.product.name} - {self.tax_category.name}"


class Discount(TenantAwareModel):
    """
    A basic discount rule, scoped to all products, a category, or
    a single product; optionally limited to a branch and/or a
    validity window.

    Example:
        "Ramadan Offer" — 15% off Category=Drinks, all branches,
        2026-03-01 -> 2026-03-30
    """
    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FIXED_AMOUNT = "fixed_amount", "Fixed Amount"

    class Scope(models.TextChoices):
        ALL_PRODUCTS = "all_products", "All Products"
        CATEGORY = "category", "Category"
        PRODUCT = "product", "Product"

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=50)
    discount_type = models.CharField(
        max_length=20,
        choices=DiscountType.choices,
        default=DiscountType.PERCENTAGE,
    )
    value = models.DecimalField(
        max_digits=12, decimal_places=4,
        validators=[MinValueValidator(0)],
        help_text="Percentage (0-100) or fixed amount, per discount_type.",
    )
    scope = models.CharField(
        max_length=20,
        choices=Scope.choices,
        default=Scope.ALL_PRODUCTS,
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="discounts",
        null=True,
        blank=True,
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="discounts",
        null=True,
        blank=True,
    )
    branch = models.ForeignKey(
        "tenants.Branch",
        on_delete=models.CASCADE,
        related_name="discounts",
        null=True,
        blank=True,
        help_text="Null = applies to all branches.",
    )
    priority = models.PositiveSmallIntegerField(default=0)
    valid_from = models.DateTimeField(null=True, blank=True)
    valid_to = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "pricing_discount"
        ordering = ["-priority", "name"]
        indexes = [
            models.Index(fields=["tenant", "branch"], name="idx_discount_tenant_branch"),
            models.Index(fields=["tenant", "is_active"], name="idx_discount_tenant_active"),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="uq_discount_tenant_code",
            ),
            models.CheckConstraint(
                check=(
                    models.Q(scope="all_products", category__isnull=True, product__isnull=True)
                    | models.Q(scope="category", category__isnull=False, product__isnull=True)
                    | models.Q(scope="product", category__isnull=True, product__isnull=False)
                ),
                name="ck_discount_scope_matches_fk",
            ),
            models.CheckConstraint(
                check=models.Q(valid_to__isnull=True) | models.Q(valid_from__isnull=True) | models.Q(valid_to__gte=models.F("valid_from")),
                name="ck_discount_valid_to_gte_valid_from",
            ),
        ]

    def __str__(self):
        return self.name