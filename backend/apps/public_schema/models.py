from django.db import models
from apps.core.models import BaseModel
import uuid

class Modules(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    model_name = models.CharField(max_length=255, unique=True)


    def __str__(self):
        return self.model_name or str(self.id)
    
class BusinessType(BaseModel):
    """Model representing different types of businesses.
    BaseModel provides common fields like 
    id, name, description, is_active, and metadata, created_at, and updated_at  is_deleted,deleted_at.
    """
    code  = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'public_schema_business_type'
        ordering = ['-created_at']

    def __str__(self):
        return self.name or str(self.id)
    
    
class UnitOfMeasure(BaseModel):
    """Model representing different units of measurement.
    BaseModel provides common fields like 
    id, name, description, is_active, and metadata, created_at, and updated_at  is_deleted,deleted_at.
    """
    code  = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'public_schema_unit_of_measurement'
        ordering = ['-created_at']

    def __str__(self):
        return self.name or str(self.id)
    

class GlobalCategory(BaseModel):
    """Model representing global categories for products or services.
    BaseModel provides common fields like 
    id, name, description, is_active, and metadata, created_at, and updated_at  is_deleted,deleted_at.
    """
    code  = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'public_schema_global_category'
        ordering = ['-created_at']

    def __str__(self):
        return self.name or str(self.id)
    

class Country(BaseModel):
    """""Model representing countries.
    BaseModel provides common fields like
    id, name, description, is_active, and metadata, created_at, and updated_at  is_deleted,deleted_at.

    """
    code = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'public_schema_country'
        ordering = ['-created_at']

    def __str__(self):
        return self.name or str(self.id)



