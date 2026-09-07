from django.urls import path
from .views import (
    RegisterView,
    CustomLoginView,
    SendVerificationEmailView,
    VerifyEmailView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="accounts-register"),
    path("login/", CustomLoginView.as_view(), name="accounts-login"),
    path(
        "send-verification/",
        SendVerificationEmailView.as_view(),
        name="accounts-send-verification",
    ),
    path(
        "verify-email/",
        VerifyEmailView.as_view(),
        name="accounts-verify-email",
    ),
]
