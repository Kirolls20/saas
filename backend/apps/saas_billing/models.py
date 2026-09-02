from django.db import models
from apps.core.models import TimestampedModel, TenantAwareModel
from apps.settings_app.models import Currency


# ==============================================================================
#                                SAAS BILLING MODELS
# ==============================================================================




class BillingCycle(models.TextChoices):
    MONTHLY = "monthly", "Monthly"
    YEARLY = "yearly", "Yearly"



class SubscriptionStatus(models.TextChoices):
    Active = "active"
    Trialing = "trialing"
    Canceled = "canceled"
    Paused = "pasued"
    Expired = "expired"

# Create your models here.
class Plan(TimestampedModel):
    name = models.CharField(max_length=100,unique=True)
    code = models.CharField(max_length=20,unique=True)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=19,decimal_places=4,default=0)
    currency = models.ForeignKey("settings_app.Currency",on_delete=models.PROTECT)
    billing_cycle = models.CharField(max_length=20,choices=BillingCycle.choices)
    trial_days= models.PositiveIntegerField(default=0)
    max_users = models.PositiveIntegerField(null=True, blank=True)
    max_branches = models.PositiveIntegerField(null=True,blank=True)
    max_pos_terminals = models.PositiveIntegerField(null=True,blank=True)
    max_products = models.PositiveIntegerField(null=True,blank= True)
    features  = models.JSONField(default=dict,blank=True)
    limits = models.JSONField(default= dict,blank=True)
    is_active = models.BooleanField(default=True)
    class Meta:
        db_table = "plans"
        ordering = ["price"]

    def __str__(self):
        return self.name


class Subscription(TenantAwareModel):
    plan = models.ForeignKey(
        Plan,
        on_delete= models.PROTECT,
        related_name='subscriptions'
    )
    status = models.CharField(
        max_length=20,
        choices=SubscriptionStatus.choices,
    )

    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    trial_ends_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    auto_renew = models.BooleanField(
        default=True,
    )

    class Meta:
        db_table = "subscriptions"
