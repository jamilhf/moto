# Moto authentication setup and device test

The client uses Supabase Auth and sends the resulting access token to FastAPI.
FastAPI verifies the token signature against the project JWKS and derives the
user identity only from the `sub` claim.

## Required Supabase configuration

Complete these steps in the **development** Supabase project before testing:

1. In **Authentication → Providers**, enable Email and Anonymous sign-ins.
   Enable email confirmation if production-like account verification is desired.
2. Add `moto://auth/callback` to **Authentication → URL Configuration → Redirect URLs**.
3. For Google, create OAuth client IDs for the iOS and Android applications,
   then enable Google in Supabase with its client ID and secret. Add
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback` as the OAuth
   provider's redirect URI.
4. For Apple, configure Sign in with Apple for the iOS bundle identifier in
   Apple Developer, then configure the Apple provider in Supabase. The iOS
   app uses a nonce-bound native Apple credential; the browser flow is a
   fallback only where native Apple authentication is unavailable.
5. Copy the project URL, publishable/anon key, and server-only service-role
   key into local environment files. Never place the service-role key in the
   Expo app.

## Local configuration

```sh
cp mobile/.env.example mobile/.env
cp backend/.env.example backend/.env
```

Set the real Supabase values in both files. `EXPO_PUBLIC_API_URL` must be the
computer's LAN address for a physical device (not `127.0.0.1`); use HTTPS in
staging and production. Start the API with:

```sh
cd backend
.venv/bin/pip install -e . pytest httpx
set -a && source .env && set +a
.venv/bin/uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Install mobile dependencies and start Expo with:

```sh
cd mobile
npm install
npx expo start
```

## Device test checklist

- [ ] iPhone: open the dev build, continue as guest, close/reopen the app,
      and confirm the guest session persists.
- [ ] iPhone: create/sign in with email and password; confirm the Home screen
      says the API session is verified.
- [ ] iPhone: request a magic link, open it on the same device, and confirm
      return to Moto through `moto://auth/callback`.
- [ ] iPhone: complete native Apple sign-in and verify the same API status.
- [ ] iPhone: complete Google sign-in and verify return from the browser.
- [ ] Android: repeat guest, email/password, magic-link, and Google checks.
- [ ] Android: sign out, reopen the app, and confirm it returns to Sign in.

Apple sign-in requires a real iPhone or an appropriately configured iOS
simulator and an Apple Developer signing configuration. Google and email
flows can be exercised on iOS/Android simulators once the redirect URL and
provider settings above are in place.
