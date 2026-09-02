from django.db import models
from apps.core.models import TenantAwareModel
from apps.tenants.models import Branch

class Warehouse(TenantAwareModel):
    name= models.CharField(max_length=150)
    code = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    branch = models.ForeignKey(
        "tenants.Branch",
        on_delete = models.PROTECT,
        related_name = "warehouses"
    )
    
    class Meta:
        db_table = "inventory_warehouses"
    
    
        indexes = [
            models.Index(
                fields=["tenant", "branch"],
            )
        ]
    

class WarehouseSettings(TenantAwareModel):
    warehouse = models.OneToOneField(
        Warehouse,
        on_delete=models.CASCADE,
        related_name="settings",
    )
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    allow_negative_stock = models.BooleanField(default=False)
    track_inventory = models.BooleanField(default=True)
    allow_backdated_transactions = models.BooleanField(default=False)
    require_location = models.BooleanField(default=False)
    require_batch = models.BooleanField(default=False)
    require_serial_number = models.BooleanField(default=False)
    allow_expired_stock = models.BooleanField(default=False)
    auto_allocate_stock = models.BooleanField(default=True)
    auto_reserve_stock = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "warehouse_setting"

    def __str__(self):
        return f"Settings - {self.warehouse}"