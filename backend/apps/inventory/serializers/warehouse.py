from rest_framework import serializers
from apps/inventory/models.warehouse import Warehouse, WarehouseSettings

class WarehouseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Warehouse
        fields = [
            "id", "tenant", "name", "code",
            "description", "branch", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class WarehouseSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = WarehouseSettings
        fields = [
            "id", "tenant", "warehouse", "is_active", "is_default",
            "allow_negative_stock", "track_inventory",
            "allow_backdated_transactions", "require_location",
            "require_batch", "require_serial_number",
            "allow_expired_stock", "auto_allocate_stock",
            "auto_reserve_stock", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
