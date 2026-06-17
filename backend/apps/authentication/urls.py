from django.urls import path
from . import views

app_name = 'authentication'

urlpatterns = [
    # Registration
    path('register/', views.TenantRegistrationView.as_view(), name='tenant-register'),

    # Login/Logout
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),

    # Password reset
    path('password-reset/', views.PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset/confirm/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),

    # Email verification
    path('verify-email/', views.EmailVerificationView.as_view(), name='verify-email'),
    path('resend-verification/', views.ResendVerificationView.as_view(), name='resend-verification'),

    # Profile
    path('profile/', views.UserProfileView.as_view(), name='profile'),

    # User management
    path('invite/', views.UserInviteView.as_view(), name='invite-user'),

    # Onboarding
    path('onboarding/complete/', views.OnboardingCompleteView.as_view(), name='onboarding-complete'),
]
