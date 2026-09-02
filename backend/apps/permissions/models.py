from django.db import models
from django.core.exceptions import ValidationError

from apps.core.models import UUIDModel, TimestampedModel, TenantAwareModel


# ============================================================
                        # ROLE
# ============================================================

class Role(TenantAwareModel):
    """
    Role belongs to a tenant.

    Examples:
        OWNER
        ADMIN
        MANAGER
        CASHIER
        INVENTORY_MANAGER
        ACCOUNTANT
        WAITER
        KITCHEN
        SUPERVISOR

    A tenant can also create its own custom roles.
    """

    name = models.CharField(
        max_length=100,
    )

    code = models.CharField(
        max_length=100,
    )

    description = models.TextField(
        blank=True,
    )


    is_active = models.BooleanField(
        default=True,
        db_index=True,
    )

    class Meta:
        db_table = "roles"
        ordering = ["name"]

        constraints = [
            models.UniqueConstraint(
                fields=["tenant", "code"],
                name="unique_role_code_per_tenant",
            ),
            models.UniqueConstraint(
                fields=["tenant", "name"],
                name="unique_role_name_per_tenant",
            ),
        ]

        indexes = [
            models.Index(
                fields=["tenant", "is_active"],
                name="role_tenant_active_idx",
            ),
            models.Index(
                fields=["tenant", "code"],
                name="role_tenant_code_idx",
            ),
        ]

    def __str__(self):
        return self.name


# ============================================================
# PERMISSION
# ============================================================

class Permission(UUIDModel):
    """
    Global permission definition.

    Permissions are NOT tenant-specific.

    Examples:
        products.view
        products.create
        products.update
        products.delete

        inventory.view
        inventory.adjust
        inventory.transfer

        orders.view
        orders.create
        orders.cancel
        orders.refund

        reports.view

        accounting.view

        users.create
        users.update
        users.delete
    """

    name = models.CharField(
        max_length=150,
    )

    code = models.CharField(
        max_length=150,
        unique=True,
    )

    module = models.CharField(
        max_length=100,
        db_index=True,
    )

    description = models.TextField(
        blank=True,
    )

    is_active = models.BooleanField(
        default=True,
        db_index=True,
    )

    class Meta:
        db_table = "permissions"
        ordering = ["module", "code"]

        indexes = [
            models.Index(
                fields=["module", "is_active"],
                name="perm_module_active_idx",
            ),
        ]

    def __str__(self):
        return self.code


# ============================================================
# ROLE PERMISSION
# ============================================================

class RolePermission(UUIDModel):
    """
    Connects a Role with a Permission.

    Example:

        Manager
            products.view
            products.create
            products.update
            inventory.view
            orders.view
            orders.create
            reports.view
    """

    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        related_name="role_permissions",
    )

    permission = models.ForeignKey(
        Permission,
        on_delete=models.CASCADE,
        related_name="role_permissions",
    )

    class Meta:
        db_table = "role_permissions"

        constraints = [
            models.UniqueConstraint(
                fields=["role", "permission"],
                name="unique_role_permission",
            ),
        ]

        indexes = [
            models.Index(
                fields=["role", "permission"],
                name="role_permission_idx",
            ),
            models.Index(
                fields=["permission"],
                name="role_perm_permission_idx",
            ),
        ]

    def __str__(self):
        return f"{self.role.code} → {self.permission.code}"


