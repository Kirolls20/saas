from django.urls import path
from django.db import transaction
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import TenantUser
from apps.tenants.models import Tenant
from apps.platform.models import _audit, AuditAction
from .views import BusinessTypeListView


class CompleteOnboardingView(APIView):
    """
    POST /api/onboarding/complete/
    Called once the tenant owner finishes the onboarding wizard.

    Marks the tenant as onboarding-complete and records an audit event.
    Does NOT change tenant status — status transitions remain explicit
    (auto-approve in registration, manual approve/reject/suspend in
    platform admin views).
    """

    permission_classes = [AllowAny]

    def post(self, request):
        tenant_id = request.data.get("tenant_id") or request.data.get("tenantId")
        if not tenant_id:
            return Response(
                {"detail": "tenant_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            tenant = Tenant.objects.get(pk=tenant_id)
        except Tenant.DoesNotExist:
            return Response(
                {"detail": "Tenant not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        # Idempotent: completing twice is fine.
        onboarding_completed = timezone.now()

        with transaction.atomic():
            tenant.onboarding_completed_at = onboarding_completed
            tenant.save(update_fields=["onboarding_completed_at"])

            _audit(
                actor=None,
                action=AuditAction.tenant_created,
                tenant=tenant,
                target_type="tenant",
                target_id=str(tenant.pk),
                metadata={
                    "event": "onboarding_completed",
                    "onboarding_completed_at": onboarding_completed.isoformat(),
                },
            )

        return Response(
            {
                "message": "Onboarding completed.",
                "tenant_id": str(tenant.pk),
                "tenant_status": tenant.status,
            },
            status=status.HTTP_200_OK,
        )


urlpatterns = [
    path("business-types/",BusinessTypeListView.as_view(),name="business-type-list",),
    path("onboarding/complete/", CompleteOnboardingView.as_view(), name="tenant-onboarding-complete"),
]
   
   