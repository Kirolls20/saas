
from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenRefreshView
from apps.accounts.views import CustomLoginView

from apps.accounts.views import CustomLoginView


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({'status': 'healthy'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path("api-auth/", include("rest_framework.urls", namespace="rest_framework")),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/accounts/login/", CustomLoginView.as_view(), name="accounts-login"),
    path("api/accounts/", include("apps.accounts.urls")),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/tenants/", include("apps.tenants.urls")),
    path("api/onboarding/", include("apps.tenants.urls")),
    path("api/settings/", include("apps.settings_app.urls")),
    path("api/platform/", include("apps.platform.urls")),
]
