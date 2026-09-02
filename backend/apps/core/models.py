import uuid
from django.db import models





# ==============================================================================
#                                CORE MODELS
# ==============================================================================



class UUIDModel(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False

    )

    class Meta:
        abstract = True



class TimestampedModel(UUIDModel):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        abstract = True

class SoftDeleteModel(models.Model):
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True,blank=True)
    class Meta:
        abstract = True 

class TenantAwareModel(TimestampedModel,SoftDeleteModel):
    tenant = models.ForeignKey(
        'tenants.Tenant',
        on_delete=models.CASCADE
    )
    class Meta:
        abstract = True