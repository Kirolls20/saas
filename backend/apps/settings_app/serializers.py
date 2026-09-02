from rest_framework import serializers
from .models import Country, Currency, TaxRate


# =============================================================================
#                                SETTINGS SERIALIZERS
# =============================================================================


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = [
            "id",
            "country_name",
            "country_code",
        ]
        read_only_fields = ["id"]


class CurrencySerializer(serializers.ModelSerializer):
    class Meta:
        model = Currency
        fields = [
            "id",
            "code",
            "name",
            "symbol",
            "decimal_places",
        ]
        read_only_fields = ["id"]


class TaxRateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaxRate
        fields = [
            "id",
            "tenant",
            "name",
            "code",
            "rate",
            "tax_type",
            "is_default",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
