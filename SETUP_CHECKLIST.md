# Moto — Foundation Setup Checklist

Last audited: 2026-07-15

This is the working checklist for Week 1 foundations. A checked item has been
verified from this workspace or completed in its named external service.

| Status | Task | Verification / next action |
| --- | --- | --- |
| [x] | Create GitHub repository | Confirmed repository: `https://github.com/jamilhf/moto`; default branch: `main`. |
| [x] | Set up branch strategy | Created remote `develop` from `main` and a local `develop` tracking branch. Use short-lived `feature/<description>` branches and merge them into `develop`; promote reviewed releases from `develop` into `main`. |
| [x] | Create Expo project | Created Expo SDK 57 TypeScript + Expo Router starter in `mobile/` (`app.json`, `package.json`, and `tsconfig.json` verified). Run `cd mobile && npm install` locally to finish dependency installation; the managed command session interrupted that long-running step. |
| [x] | Create FastAPI project | Created `backend/` with FastAPI application factory, `GET /health`, a health test, and Python project configuration. Run `cd backend && .venv/bin/pip install -e . pytest httpx && .venv/bin/pytest` locally to install and verify dependencies; the managed command session interrupted dependency download. |
| [ ] | Create Supabase project | Requires creating separate development, staging, and production projects in Supabase. No local Supabase configuration exists yet. |
| [ ] | Configure environment variables | Added non-secret templates: `backend/.env.example` and `mobile/.env.example`. Populate them from the development Supabase project and secret manager after the project exists; actual `.env` files remain ignored. |
| [x] | Implement authentication | Added Expo SecureStore-backed Supabase Auth, guest/email/password/magic-link/Google/Apple flows, PKCE callback handling, and FastAPI JWKS bearer-token validation at `GET /v1/me`. |
| [x] | Add Postman QA coverage | Added an importable collection for health, Supabase password login, authenticated identity, and missing-token checks. See [POSTMAN_TESTING.md](./POSTMAN_TESTING.md). |
| [ ] | Test login on iPhone and Android | Web guest sign-in verified on 2026-07-17. Physical-device and API-token verification remain pending; follow [AUTH_SETUP.md](./AUTH_SETUP.md). |

## Branch strategy

- `main`: protected, production-ready releases only.
- `develop`: protected integration branch for completed features.
- `feature/<short-description>`: branch from `develop`; merge via pull request after checks pass.
- `fix/<short-description>`: branch from `develop` for non-urgent fixes.
- `hotfix/<short-description>`: branch from `main` only for production incidents; merge back into both `main` and `develop`.

### Remaining GitHub setting

- [ ] Protect `main` and `develop` in GitHub: require pull requests and passing checks; prevent force pushes and direct deletion. This requires repository-admin settings access and is not exposed by the connected GitHub integration.

## Definition of complete

Before checking an item, record the relevant evidence here: repository URL and
branch protections, project bootstrap command/version, Supabase project refs,
or the committed example environment-variable files. Never record secret
values in this document.
