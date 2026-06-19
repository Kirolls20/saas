# AGENTS.md

## Quick Reference

```bash
# Activate venv (Windows)
.\venv\Scripts\activate

# Run dev server
python manage.py runserver

# Run tests (Django TestCase; no pytest configured)
python manage.py test

# Make & apply migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Seed initial data (business types, roles, countries, etc.)
python manage.py seed_data

# Generate a provisioning token (system owner only)
python manage.py generate_token --count 1 --note "Acme Corp"

# Django shell
python manage.py shell
```

## Architecture

Multi-tenant SaaS backend (Django 5.0+ + DRF + PostgreSQL).

- **Settings module**: `backend.settings`
- **Custom User model**: `apps.users.User` (`AUTH_USER_MODEL = 'users.User'`)
- **Auth**: JWT via `rest_framework_simplejwt` (endpoints: `/api/token/`, `/api/token/refresh/`)
- **Tenant isolation**: `django_multitenant` with `TenantModel` base class; tenant_id field required on all tenant-scoped models
- **Database**: PostgreSQL required (`psycopg2-binary`); no SQLite fallback
- **Tenant on request**: `apps.tenants.middleware.TenantMiddleware` sets `request.tenant` from `request.user.tenant`
- **Default permissions**: `IsAuthenticated` + `IsOnboardingCompleted` (enforced globally in `REST_FRAMEWORK['DEFAULT_PERMISSION_CLASSES']`)
- **Development email**: Console backend; `FRONTEND_URL = 'http://localhost:3000'`

## App Layout (`apps/`)

| App | Purpose |
|---|---|
| `core` | Abstract base models (see below) |
| `tenants` | Tenant, TenantBranch, TenantDomain, TenantModule, Invitation, TenantMiddleware |
| `users` | User, UserProfile, Role, Permission, UserBranchAssignment, custom permissions |
| `public_schema` | Shared/reference data: BusinessType, UnitOfMeasure, GlobalCategory, Country |
| `authentication` | Auth endpoints, ProvisioningToken, EmailVerification, PasswordResetToken, commands |
| `inventory` | Inventory management (stub) |
| `pos` | Point of sale (stub) |
| `sales` | Sales tracking (stub) |
| `suppliers` | Supplier management (stub) |
| `payments` | Payment processing (stub) |
| `notifications` | Notification system (stub) |

## Abstract Base Models (`apps/core/models.py`)

- **TimestampedModel** — auto `created_at`/`updated_at`
- **SoftDeleteModel** — `is_deleted`, `deleted_at`; `.objects` filters out soft-deleted; `.all_objects` includes them
- **TenantAwareModel** — extends TenantModel + TimestampedModel; requires `tenant_id = "tenant_id"` class attribute
- **BaseModel** — combines TimestampedModel + SoftDeleteModel; adds UUID pk, `name`, `description`, `is_active`, `metadata` (JSONField)

## Key Conventions

- All models use UUID primary keys (`uuid.uuid4`)
- Tenant-scoped models must extend `TenantModel` (or `TenantAwareModel`/`BaseModel`) and declare `tenant_id = "tenant_id"`
- Serializer codes are normalized with `.strip().upper()` (see `public_schema/serializers.py`)
- Soft delete is the default; use `.all_objects` manager to bypass
- TenantBranch auto-generates `code` as `BR{id[:6].upper()}` on save

## Import Style

Use relative imports within an app (`from .models import ...`) and absolute `apps.` prefixed imports across apps (`from apps.core.models import BaseModel`).

## Known Issues

- `CORS_ALLOW_ALL_ORIGINS = True` in settings — development-only; restrict in production
- Most domain apps (inventory, pos, sales, suppliers, payments, notifications) are stubs — models/views are empty

## Database Setup

Requires PostgreSQL with a `saas_db` database. Connection settings are in `backend/settings.py`. No `.env` file — credentials are currently hardcoded.

## URL Structure

- `/admin/` — Django admin
- `/api/health/` — Health check endpoint
- `/api-auth/` — DRF browsable API auth
- `/api/token/` — JWT obtain pair
- `/api/token/refresh/` — JWT refresh
- `/api/auth/register/` — Tenant registration (requires ProvisioningToken)
- `/api/auth/login/` — User login
- `/api/auth/logout/` — User logout
- `/api/auth/password-reset/` — Request password reset
- `/api/auth/password-reset/confirm/` — Confirm password reset
- `/api/auth/verify-email/` — Verify email
- `/api/auth/resend-verification/` — Resend verification email
- `/api/auth/profile/` — User profile (GET/PUT)
- `/api/auth/invite/` — Invite user to tenant
- `/api/onboarding/complete/` — Complete tenant onboarding wizard
- `/api/public/business-types/` — List business types (for registration)
- `/api/public/countries/` — List countries (for registration)
- `/api/public/units-of-measure/` — List units of measure (authed)
- `/api/public/categories/` — List global categories (authed)
