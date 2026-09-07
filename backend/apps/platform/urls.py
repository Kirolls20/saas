from django.urls import path

from .views import (
    TenantPendingListView,
    TenantApproveView,
    TenantRejectView,
    TenantSuspendView,
)

urlpatterns = [
    path("tenants/pending/", TenantPendingListView.as_view(), name="platform-tenant-pending-list"),
    path("tenants/<str:tenant_id>/approve/", TenantApproveView.as_view(), name="platform-tenant-approve"),
    path("tenants/<str:tenant_id>/reject/", TenantRejectView.as_view(), name="platform-tenant-reject"),
    path("tenants/<str:tenant_id>/suspend/", TenantSuspendView.as_view(), name="platform-tenant-suspend"),
]
