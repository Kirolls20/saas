# Authentication & Email Verification — Internal Reference

> Study guide for the auth code in `apps/accounts`. The actual logic lives here;
> this file exists to make the existing code self-documenting.

---

## 1. Models that matter

### `User` (`apps/accounts/models.py:71`)

| Field / property | What it means | Drives auth decision? |
|---|---|---|
| `email` (unique) | Primary identifier. Also stored in `username` for AbstractUser compatibility. | Login credential |
| `password` | Django's hashed password field (set via `set_password()` / `create_user()`). | Checked by `user.check_password()` |
| `is_active` | Account is allowed to authenticate. Set `False` at registration, `True` after email verification. | **Yes** — the login gate. See `CustomLoginView.post` |
| `email_verified_at` | `NULL` means not verified; any timestamp means verified. | Source of truth for `is_email_verified` |
| `is_email_verified` (property) | `True` iff `email_verified_at is not None`. Read-only convenience. | Derived from `email_verified_at` |
| `is_superuser` / `is_staff` | Django roles. Unused by this app's self-service flow. | Not used for tenant gating |

The user is **global** (not tenant-scoped). Their tenant membership lives in `TenantUser`.

> **Gotcha that bit us before:** `UserManager.create_user()` does not set `is_active`, so it inherited AbstractUser's `default=True`. Registration was therefore creating active users, which let people log in before verifying. The fix lives in `RegisterView.post`, which now explicitly sets `is_active=False` after `serializer.save()`.

### `EmailVerificationToken` (`apps/accounts/models.py:217`)

Single-use, expiring token for email verification. Only a SHA-256 hash is stored; the raw token goes out in the email and is never persisted.

| Column | Purpose |
|---|---|
| `user` | Whose email is being verified |
| `token_hash` | SHA-256 of the raw token, unique |
| `expires_at` | 24 hours after creation |
| `used_at` | `NULL` = unused; set when the link is consumed |

**Properties:**
- `is_used` — `used_at is not None`
- `is_expired` — `now >= expires_at`
- `is_valid` — `not is_used and not is_expired` (not used inside the view — the view is more granular)

### `Tenant` (`apps/tenants/models.py:35`)

Relevant field for the login redirect story:

| Field | What it means |
|---|---|
| `onboarding_completed_at` | `NULL` = tenant hasn't finished onboarding. The self-service registration flow sets this (`timezone.now()`), so tenants created through the app are onboarding-complete from birth. Used to decide whether to redirect to `/dashboard` or `/onboarding` after login. |

### `TenantUser` (`apps/accounts/models.py:104`)

Membership of a user in a tenant, with a role. A user can hold multiple `TenantUser` rows.

The login view picks the first `TenantUser` to derive `tenant_id` for the JWT. (Multi-tenant switching isn't implemented yet — that's why it just grabs `.first()`.)

---

## 2. Endpoints

All under `api/accounts/` and `api/auth/` (same `apps.accounts.urls`).

| Method | Path | View | Who can call | Side effects |
|---|---|---|---|---|
| `POST` | `/api/accounts/register/` | `RegisterView` | Anyone | Creates user+tenant+role+user-link+branch+api-key+permissions, sends verification email, sets `is_active=False` |
| `POST` | `/api/accounts/login/` (also `/api/auth/login/`) | `CustomLoginView` | Anyone | Validates creds → checks `is_active` → issues JWT + user payload |
| `POST` | `/api/accounts/send-verification/` | `SendVerificationEmailView` | Anyone | Validates email start → creates new token + sends email |
| `GET` | `/api/accounts/verify-email/?token=…` | `VerifyEmailView` | Anyone (with valid token) | Consumes token → sets `email_verified_at` + `is_active=True` |

### 2a. JWT infrastructure (not auth-gated at the app level)

- `POST /api/token/refresh/` — `rest_framework_simplejwt.views.TokenRefreshView`. Takes a refresh token, returns a new access token. Registered in `backend/urls.py`.
- `TokenObtainPairView` (`/api/token/`) is **imported but not wired into the URLConf** — there is no path for it. The only login path in this project is `CustomLoginView`.

---

## 3. The login gate, step by step

`CustomLoginView.post` (`apps/accounts/views.py`):

1. Extract `email` / `password` from `request.data`.
2. `User.objects.get(email=email)` — if `DoesNotExist`, 401 "Invalid email or password" (don't reveal whether the email exists).
3. `user.check_password(password)` — if wrong, 401 "Invalid email or password".
4. **`if not user.is_active:`** — 403 with `email_not_verified=True` and the user's email. This is the **verification gate**. An unverified registration-created user has `is_active=False`, so this fires. The frontend (`LoginPage.tsx`) reads `email_not_verified` from the error's `data` and shows the "Email not verified" banner + resend link.
5. `RefreshToken.for_user(user)` — mint JWT pair.
6. Pick the first `TenantUser` → `tenant_id` for the JWT.
7. Read `tenant.onboarding_completed_at` → `is_onboarding_completed` flag.
8. Return `{ access, refresh, user: { id, email, first_name, last_name, is_superuser, tenant_id, is_email_verified, is_onboarding_completed } }`.

The **active-gates-the-login** contract is what the frontend relies on. The email `is_email_verified` flag in the user payload is a convenience for the UI; the actual block is `is_active=False`.

---

## 4. The verification flow, step by step

### Registration creates the pending state

`RegisterView.post`:

1. Validate via `RegistrationSerializer`.
2. `serializer.save()` — the `@transaction.atomic` method in `RegistrationSerializer.create` builds: User, Tenant (with `onboarding_completed_at=timezone.now()`), Owner Role, TenantUser, all permissions via `RolePermission`, default Branch, `TenantAPIKey`. **User is `is_active=False`** (set in `RegisterView.post` after save).
3. `_generate_verification_token(user)` — delete superseded unused tokens, create a fresh one with `expires_at = now + 24h`, return the raw token.
4. `_send_verification_email(user, raw_token)` — build the HTML email with the link `{FRONTEND_URL}/verify-email?token={raw_token}` and send via Django's `send_mail` (Gmail SMTP in this project's settings).

### The user clicks the link

`VerifyEmailView.get`:

1. Extract `token` from `request.query_params`.
2. **`with transaction.atomic():`** — serialize concurrent hits (React StrictMode double-fire in dev, or Gmail link prefetch).
3. `EmailVerificationToken.objects.select_for_update().select_related("user").get(token_hash=token_hash)`. If missing → 400 "Invalid or expired".
4. **`if user.is_email_verified:`** return 200 immediately with "Email already verified. You can sign in." — **idempotent**. This is why double-clicks and prefetch don't break the flow.
5. **`if verification_token.is_expired:`** → 400 "Expired. Please request a new one."
6. **`if verification_token.is_used:`** → 400 "Already been used. Please request a new one." (shouldn't normally happen due to the `delete()` in `_generate_verification_token`, but it's a safe fallback.)
7. Mark token `used_at=now`, save.
8. **`user.email_verified_at = now` AND `user.is_active = True`**, save.
9. Return 200 "Email verified successfully! You can now sign in."

### Resending

`SendVerificationEmailView.post`:

1. Look up `User` by email. If missing → 200 "If an account with that email exists…" (don't reveal existence).
2. If `user.is_email_verified` → 200 "Already verified. You can sign in."
3. Call `_generate_verification_token(user)` (which deletes superseded unused tokens) and send the email.
4. Return the same generic message.

Superseding unused tokens instead of marking them "used" means a previously-sent email link now reads as "invalid/expired" (step 5 above) rather than "already been used" — the misleading error from before.

---

## 5. The response shapes the frontend reacts to

### Login success (JWT + user)

```json
{
  "access": "<jwt>",
  "refresh": "<jwt>",
  "user": {
    "id": "<uuid>",
    "email": "user@example.com",
    "first_name": "…",
    "last_name": "…",
    "is_superuser": false,
    "tenant_id": "<uuid|null>",
    "is_email_verified": true,
    "is_onboarding_completed": true
  }
}
```

The frontend stores `access` + `refresh` in localStorage, stores the `user` JSON, and uses `is_onboarding_completed` to decide whether to redirect to `/dashboard` (true) or `/onboarding` (false).

### Login blocked (unverified account)

```json
{
  "detail": "Please verify your email address before signing in.",
  "email_not_verified": true,
  "email": "user@example.com"
}
```

`LoginPage.tsx` does `if (err instanceof Error && (err as any).data?.email_not_verified)` to detect this case and show the amber banner.

### Verify success

```json
{ "message": "Email verified successfully! You can now sign in.", "email": "user@example.com" }
```

### Verify already-verified (idempotent)

```json
{ "message": "Email already verified. You can sign in.", "email": "user@example.com" }
```

### Verify expired / used

```json
{ "detail": "This verification link has expired. Please request a new one." }
```
```json
{ "detail": "This verification link has already been used. Please request a new one." }
```

---

## 6. Frontend account of the flow

- **`api-service.ts`** — `login()` posts to `/api/accounts/login/`. `verifyEmail(token)` and `resendVerification(email)` hit the verify/ resend endpoints. The `request()` helper auto-refreshes the access token on 401 if a refresh token is present.
- **`AuthProvider.tsx`** — on mount, reads user + tokens from localStorage; if both exist, treats the session as authenticated and reads `is_onboarding_completed` from the stored user. `login()` calls `api.login()`, stores both tokens and the user payload.
- **`App.tsx`** → `AuthRedirect` — if authenticated and not onboarding-complete → `/onboarding`; if authenticated and onboarding-complete → `/dashboard`.
- **`LoginPage.tsx`** — on 403 with `email_not_verified: true`, stores the email and shows the resend UI inline (calls `send-verification/` directly, not through `api-service`).
- **`VerifyEmailPage.tsx`** — reads `token` from `?token=`, calls `GET /api/accounts/verify-email/?token=…` once (guarded by a ref so StrictMode's double-mount doesn't fire it twice). Three terminal states: success (green checkmark → "Continue to sign in" → navigate to `/login`), error (red X → "Back to registration"), expired (orange clock → "Resend verification email").
- **`RegisterPage.tsx`** — on 201, transitions to a "Check your email" success screen showing the user's email address. It does **not** store a session or redirect to login — the user still has to verify and then sign in.

---

## 7. Edge cases and how the code handles them

| Scenario | What happens |
|---|---|
| User clicks the email link twice (or a mail client prefetches it) | First hit does the real verification. Second hit sees `is_email_verified=True` and returns 200 "already verified" — **no error**. |
| User clicks an expired link | 400 "expired" → frontend shows expired screen with "Resend verification email". |
| Admin resends verification | Old unused tokens are **deleted** (not marked used) in `_generate_verification_token`, so the old link now shows "expired" (not "already been used"). |
| User tries to log in before clicking any link | `is_active=False` → 403 `email_not_verified: true` → frontend shows the unverified warning and a resend button. |
| User who was already verified tries the verify link again | 200 "already verified" (idempotent). |
| `?token=` missing from the URL | 400 "Verification token is required." |
| `login/` hit with wrong password | 401 "Invalid email or password" — does **not** reveal whether the email exists (both unknown-user and wrong-password return the same message). |
| Login with correct password but unverified account | 403 `email_not_verified: true` — same response shape the frontend keys off. |
| Concurrent verify requests (StrictMode double-mount) | `select_for_update` + `transaction.atomic` serializes them — only the first does the real work, the second either sees `is_email_verified=True` (returns 200) or finds the token already used (returns the "already been used" message, which is now a safe fallback, not the misleading case). |

---

## 8. Where to look next if you're tracing a bug

| If the symptom is… | Start reading… |
|---|---|
| "I can log in before verifying" | `RegisterView.post` line ~107 (the `is_active=False` set) and `CustomLoginView.post` line ~161 (the `if not user.is_active` guard). Confirm `is_active` is actually `False` in the DB for a freshly registered user. |
| "Verification link says 'already been used' on first click" | `VerifyEmailView.get` — check the idempotent `is_email_verified` early-return; check `_generate_verification_token` deletes superseded tokens; check you don't have a stale token in the DB from a previous resend that was `used_at`-marked instead of deleted. |
| "Login bounces to /onboarding every time" | `CustomLoginView.post` line ~190 `is_onboarding_completed = bool(tenant and tenant.onboarding_completed_at is not None)`, the `AuthRedirect` in `App.tsx`, and the `OnboardingPage.tsx` sign-out escape hatch. |
| "Token prefetch from Gmail breaks verification" | `VerifyEmailView.get` `with transaction.atomic():` + `select_for_update()` block and the `is_email_verified` early-return. |
| "Resending creates a confusing old-link state" | `_generate_verification_token`'s `delete()` of superseded tokens vs the old `update(used_at=…)` approach. |

---

## 9. What the code does **not** do (yet)

- No multi-tenant switching at login — `CustomLoginView` grabs the first `TenantUser` and sticks the `tenant_id` in the JWT. A user with multiple tenants would only get the first one.
- No "forgot password" link inside the verification email — the email only has the verify button.
- No rate limiting on `send-verification/` — a spammer could hammer it. The "don't reveal existence" message is the only protection right now.
- No token rotation on login — the refresh token is reused until expiry. The JWT access token expiry is whatever `rest_framework_simplejwt` defaults to.
