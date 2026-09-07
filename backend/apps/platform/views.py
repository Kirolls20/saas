from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.platform.models import AuditLog
from apps.platform.models import (
    AuditAction,
    _require_platform_admin,
    _tenant_approve,
    _tenant_reject,
    _tenant_suspend,
)


class PlatformAdminRequiredMixin:
    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        _require_platform_admin(request.user)


class TenantPendingListView(PlatformAdminRequiredMixin, APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from apps.tenants.models import Tenant
        pending = (
            Tenant.objects.filter(status="pending")
            .select_related("business_type", "country")
            .order_by("-created_at")
        )
        data = [
            {
                "id": str(t.pk),
                "name": t.name,
                "slug": t.slug,
                "status": t.status,
                "owner_email": t.email,
                "business_name": t.name,
                "business_type": t.business_type.name if t.business_type else None,
                "country": t.country.country_name if t.country else None,
                "created_at": t.created_at.isoformat(),
            }
            for t in pending
        ]
        return Response({"count": len(data), "results": data})


class TenantApproveView(PlatformAdminRequiredMixin, APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, tenant_id):
        from apps.tenants.models import Tenant
        try:
            tenant = Tenant.objects.get(pk=tenant_id)
        except Tenant.DoesNotExist:
            return Response({"detail": "Tenant not found."}, status=status.HTTP_404_NOT_FOUND)

        ip = request.META.get("REMOTE_ADDR", "")
        ua = request.META.get("HTTP_USER_AGENT", "")
        audit = _tenant_approve(
            tenant,
            reviewed_by=request.user,
            ip_address=ip,
            user_agent=ua,
        )
        return Response({
            "message": "Tenant approved and activated.",
            "tenant_id": str(tenant.pk),
            "new_status": tenant.status,
            "audit_id": str(audit.pk),
        }, status=status.HTTP_200_OK)


class TenantRejectView(PlatformAdminRequiredMixin, APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, tenant_id):
        from apps.tenants.models import Tenant
        try:
            tenant = Tenant.objects.get(pk=tenant_id)
        except Tenant.DoesNotExist:
            return Response({"detail": "Tenant not found."}, status=status.HTTP_404_NOT_FOUND)

        rejection_reason = request.data.get("reason", "") or ""
        ip = request.META.get("REMOTE_ADDR", "")
        ua = request.META.get("HTTP_USER_AGENT", "")
        audit = _tenant_reject(
            tenant,
            reviewed_by=request.user,
            ip_address=ip,
            user_agent=ua,
            rejection_reason=rejection_reason,
        )
        return Response({
            "message": "Tenant rejected and suspended.",
            "tenant_id": str(tenant.pk),
            "new_status": tenant.status,
            "audit_id": str(audit.pk),
        }, status=status.HTTP_200_OK)


class TenantSuspendView(PlatformAdminRequiredMixin, APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, tenant_id):
        from apps.tenants.models import Tenant
        try:
            tenant = Tenant.objects.get(pk=tenant_id)
        except Tenant.DoesNotExist:
            return Response({"detail": "Tenant not found."}, status=status.HTTP_404_NOT_FOUND)

        ip = request.META.get("REMOTE_ADDR", "")
        ua = request.META.get("HTTP_USER_AGENT", "")
        audit = _tenant_suspend(
            tenant,
            reviewed_by=request.user,
            ip_address=ip,
            user_agent=ua,
        )
        return Response({
            "message": "Tenant suspended.",
            "tenant_id": str(tenant.pk),
            "new_status": tenant.status,
            "audit_id": str(audit.pk),
        }, status=status.HTTP_200_OK)
