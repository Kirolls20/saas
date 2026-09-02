from django.db import models
from apps.core.models import UUIDModel, TenantAwareModel
# Create your models here.




# ==============================================================================
#                                SETTINGS APP MODELS
# ==============================================================================


class TaxType(models.TextChoices):
    VAT = "vat", "VAT"
    SALES_TAX = "sales_tax", "Sales Tax"
    SERVICE_TAX = "service_tax", "Service Tax"
    OTHER = "other", "Other"




class Country(models.Model):
    country_name = models.CharField(max_length=100,unique=True)
    country_code = models.CharField(max_length=12,unique=True)

    class Meta:
        db_table = "Country"

    def __str__(self):
        return self.country_name




class Currency(UUIDModel):
    code = models.CharField(
        max_length=3,
        unique=True,
    )

    name = models.CharField(
        max_length=100,
        unique=True,
    )

    symbol = models.CharField(
        max_length=10,
    )

    decimal_places = models.PositiveSmallIntegerField(
        default=3,
    )

    class Meta:
        db_table = "currencies"
        ordering = ["code"]

    def __str__(self):
        return f"{self.code} - {self.name}"


class TaxRate(TenantAwareModel):
    name = models.CharField(
        max_length=100,
    )

    code = models.CharField(
        max_length=50,
    )

    rate = models.DecimalField(
        max_digits=7,
        decimal_places=4,
    )

    tax_type = models.CharField(
        max_length=30,
        choices=TaxType.choices,
    )

    is_default = models.BooleanField(
        default=False,
    )

    is_active = models.BooleanField(
        default=True,
    )

    class Meta:
        db_table = "tax_rates"
        ordering = ["name"]

        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="unique_tax_rate_code_per_tenant",
            ),
        ]

    def __str__(self):
        return f"{self.name} ({self.rate}%)"