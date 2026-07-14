# Moto — Technical Design Document

**Status:** Draft · **Version:** MVP · **Companion:** [PRD](./PRD.md)  
**Clients:** Expo React Native (iOS/Android) · **API:** FastAPI · **Data/Auth:** Supabase PostgreSQL/Auth

## 1. Scope and decisions

Moto is a private quote collection and discovery app. The MVP delivers email, Apple, Google, and anonymous/guest authentication; curated-quote discovery; personal quotes, saves, collections, mood check-ins, a daily recommendation, and opt-in push notifications. Astrology is persisted only when explicitly enabled and is protected behind a feature flag (`astrology_personalization`), so it may ship after core personalization is validated.

The mobile app never holds a Supabase service-role key. It authenticates through Supabase Auth, then sends its access token to FastAPI. FastAPI is the only path to product data and applies product rules; Supabase Row Level Security (RLS) is defense in depth for any future direct access.

### Non-functional targets

| Area | Target |
| --- | --- |
| Availability | 99.5% monthly API availability for MVP |
| API latency | p95 under 500 ms for read endpoints; under 1 s for recommendation |
| Scale | 10k MAU without architecture changes |
| Accessibility | WCAG 2.1 AA-equivalent mobile UI: dynamic text, labels, contrast, screen-reader support |
| Privacy | TLS in transit; encrypted managed storage at rest; data export/deletion supported |

## 2. Overall architecture

```mermaid
flowchart TB
  M[Expo app\niOS / Android] -->|Supabase Auth: OAuth, email, anonymous| A[Supabase Auth]
  M -->|Bearer access token / HTTPS| F[FastAPI API]
  F -->|verify JWT via JWKS| A
  F -->|service role, parameterized queries| DB[(Supabase PostgreSQL)]
  F -->|send push| E[Expo Push Service]
  S[Cloud Scheduler\nevery 15 minutes] -->|signed internal request| J[FastAPI notification job]
  J --> DB
  J --> E
  E --> M
  W[Admin import / moderation tool] --> F
```

### Components

- **Expo app:** presentation, navigation, local UI state, offline cache, device push-token registration. It accesses Auth using `@supabase/supabase-js` with Expo SecureStore storage.
- **FastAPI:** versioned REST API, authorization, search, recommendation selection, data export/deletion orchestration, content-report intake, and internal notification job.
- **Supabase:** Auth, PostgreSQL, managed backups, and migrations. Use private database network access where the deployment platform supports it.
- **Scheduler and push:** a managed scheduler invokes an authenticated internal FastAPI endpoint. The job selects due users by IANA time zone and sends through Expo Push API. Expo receipt processing marks invalid device tokens inactive.
- **Admin tooling:** a separate protected web/CLI surface calls admin-only FastAPI endpoints. It is not part of the consumer mobile build.

### Deployment environments

Separate development, staging, and production Supabase projects and API deployments. Environment values include `SUPABASE_URL`, `SUPABASE_JWKS_URL`, server-only `SUPABASE_SERVICE_ROLE_KEY`, `EXPO_ACCESS_TOKEN`, `SCHEDULER_SHARED_SECRET`, `DATABASE_URL`, and mobile-safe `EXPO_PUBLIC_API_URL`/`EXPO_PUBLIC_SUPABASE_URL`/`EXPO_PUBLIC_SUPABASE_ANON_KEY`. Secrets live in the hosting provider/Expo secret store, never in source control.

## 3. Request, authorization, and recommendation design

### Request lifecycle

1. Expo obtains or refreshes a Supabase access token.
2. API client sends `Authorization: Bearer <token>` and a generated `X-Request-ID`.
3. FastAPI validates issuer, audience, expiration, and signature against Supabase JWKS; it derives `user_id` solely from JWT `sub`.
4. Endpoint authorizes the action, executes parameterized data access, and returns a typed JSON response.
5. API logs structured operational metadata only (request ID, route, status, duration); it never logs quote notes, birth data, or raw tokens.

### Daily recommendation algorithm (MVP)

The API selects from active, approved quotes and excludes quotes delivered to that user in the prior 90 days. It scores candidates using mood-tag match (highest weight), topic preference match, saved-quote topic affinity, and a small deterministic diversity/random factor. A selected result is written to `daily_recommendations` before it is returned, making retries idempotent. If too few candidates remain, the 90-day exclusion is relaxed only after exhausting other candidates. Astrology, if enabled, is a low-weight topic tie-breaker and never overrides an explicit mood.

```mermaid
sequenceDiagram
  participant U as User
  participant App as Expo app
  participant API as FastAPI
  participant DB as PostgreSQL
  U->>App: Opens Home / chooses mood
  App->>API: POST /v1/moods (optional)
  API->>DB: Store private check-in
  App->>API: GET /v1/recommendations/daily
  API->>DB: Find today's existing recommendation
  alt Already selected today
    DB-->>API: Stored quote
  else New selection
    API->>DB: Score eligible quotes; exclude recent delivery
    API->>DB: Insert daily recommendation
  end
  API-->>App: Quote + reason + actions
  U->>App: Save or share quote
  App->>API: POST /v1/saved-quotes
  API->>DB: Upsert save
```

## 4. Database schema — Supabase PostgreSQL

All timestamps are `timestamptz` and UTC. UUID primary keys use `gen_random_uuid()`. User-owned tables reference `auth.users(id)` with `on delete cascade`. Enum-like values use validated `text` check constraints initially, keeping content taxonomy easy to evolve.

### Entity relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  AUTH_USERS ||--o{ USER_TOPIC_PREFERENCES : selects
  TOPICS ||--o{ USER_TOPIC_PREFERENCES : preferred
  AUTHORS ||--o{ QUOTES : attributed_to
  QUOTES ||--o{ QUOTE_TOPICS : classified_as
  TOPICS ||--o{ QUOTE_TOPICS : labels
  AUTH_USERS ||--o{ SAVED_QUOTES : saves
  QUOTES ||--o{ SAVED_QUOTES : saved
  AUTH_USERS ||--o{ COLLECTIONS : owns
  COLLECTIONS ||--o{ COLLECTION_QUOTES : contains
  SAVED_QUOTES ||--o{ COLLECTION_QUOTES : placed_in
  AUTH_USERS ||--o{ MOOD_CHECKINS : records
  AUTH_USERS ||--o{ DAILY_RECOMMENDATIONS : receives
  QUOTES ||--o{ DAILY_RECOMMENDATIONS : selected
  AUTH_USERS ||--o{ DEVICE_TOKENS : registers
  AUTH_USERS ||--o{ QUOTE_REPORTS : files
  QUOTES ||--o{ QUOTE_REPORTS : reported
```

### Tables

| Table | Purpose / important columns |
| --- | --- |
| `profiles` | One row per user: `id`, `display_name`, `time_zone`, `onboarding_completed_at`, `astrology_enabled`, `zodiac_sign`, `birth_date` (nullable), timestamps |
| `topics` | Curated taxonomy: `id`, unique `slug`, `name`, `is_active` |
| `user_topic_preferences` | User/topic join: `user_id`, `topic_id`, `weight`; unique pair |
| `authors` | `id`, `name`, `normalized_name`, `bio`, timestamps |
| `quotes` | Editorial or user-created content: `id`, `text`, `author_id`, `author_display`, `source`, `attribution_status`, `origin`, `owner_id` nullable, `visibility`, `review_status`, `search_vector`, timestamps |
| `quote_topics` | Quote/topic join: `quote_id`, `topic_id`, `strength`; unique pair |
| `saved_quotes` | User save and optional private note: `id`, `user_id`, `quote_id`, `note`, timestamps; unique `(user_id, quote_id)` |
| `collections` | User collections: `id`, `user_id`, `name`, `position`, timestamps; unique lower-case name per user |
| `collection_quotes` | Placement: `collection_id`, `saved_quote_id`, `position`, timestamps; unique pair |
| `mood_checkins` | Private event: `id`, `user_id`, `mood`, `recorded_at`, `source`; check-listed mood |
| `daily_recommendations` | `id`, `user_id`, `local_date`, `quote_id`, `mood_at_selection`, `selection_version`, `delivered_at`, `opened_at`; unique `(user_id, local_date)` |
| `device_tokens` | `id`, `user_id`, `expo_push_token`, `platform`, `is_active`, `last_seen_at`, `failed_at`; unique token |
| `quote_reports` | `id`, `reporter_id`, `quote_id`, `reason`, `detail`, `status`, reviewer metadata |
| `audit_events` | Sensitive-account actions only: `id`, `actor_id`, `action`, `target_type`, `target_id`, `metadata` (no sensitive free text), timestamp |

### Core SQL migration outline

```sql
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  time_zone text not null default 'UTC',
  onboarding_completed_at timestamptz,
  astrology_enabled boolean not null default false,
  zodiac_sign text check (zodiac_sign in ('aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces')),
  birth_date date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check ((not astrology_enabled) or zodiac_sign is not null or birth_date is not null)
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(text) between 1 and 2000),
  author_id uuid references public.authors(id) on delete set null,
  author_display text, source text,
  attribution_status text not null default 'unknown' check (attribution_status in ('verified','unknown','disputed')),
  origin text not null check (origin in ('editorial','user')),
  owner_id uuid references auth.users(id) on delete cascade,
  visibility text not null default 'private' check (visibility in ('private','editorial')),
  review_status text not null default 'approved' check (review_status in ('pending','approved','rejected')),
  search_vector tsvector generated always as (to_tsvector('english', coalesce(text,'') || ' ' || coalesce(author_display,''))) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check ((origin = 'editorial' and owner_id is null and visibility = 'editorial') or (origin = 'user' and owner_id is not null and visibility = 'private'))
);
create index quotes_search_idx on public.quotes using gin(search_vector);

create table public.saved_quotes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  note text check (char_length(note) <= 2000), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id, quote_id)
);
create table public.mood_checkins (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  mood text not null check (mood in ('motivated','calm','hopeful','reflective','stressed','sad','grateful','confident')),
  source text not null default 'manual' check (source in ('manual','onboarding')), recorded_at timestamptz not null default now()
);
create index mood_checkins_user_time_idx on public.mood_checkins(user_id, recorded_at desc);
create table public.daily_recommendations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null, quote_id uuid not null references public.quotes(id), mood_at_selection text,
  selection_version smallint not null default 1, delivered_at timestamptz, opened_at timestamptz,
  created_at timestamptz not null default now(), unique(user_id, local_date)
);
```

Add analogous migrations for the remaining tables and indexes on all foreign keys, `daily_recommendations(user_id, local_date desc)`, `saved_quotes(user_id, created_at desc)`, and `quotes(review_status, visibility)`.

### RLS and database access

Enable RLS on every `public` table. The API uses the service role after application-level authorization. RLS policies provide these minimum guarantees for an authenticated client role: users can read/update only their `profiles`, CRUD only their own saves, collections, moods, tokens, and reports; they can read only approved editorial quotes and their own private quotes; and no client role can alter editorial content. A `handle_new_user` trigger creates the `profiles` row. A deletion procedure deletes user data and then calls the Auth admin API from FastAPI to remove the Auth identity.

## 5. FastAPI API specification

Base URL: `/v1`. JSON uses ISO-8601 timestamps and UUID strings. All authenticated endpoints require `Authorization: Bearer <Supabase JWT>`. List endpoints use cursor pagination: `?limit=20&cursor=<opaque>`; maximum `limit=50`. Successful writes return the resource; `DELETE` returns `204`.

### Public/authenticated endpoints

| Method / path | Purpose | Key request fields |
| --- | --- | --- |
| `GET /health` | Liveness/readiness probe | none |
| `GET /v1/me` | Profile and settings | — |
| `PATCH /v1/me` | Update profile/preferences | `display_name`, `time_zone`, `astrology_enabled`, `zodiac_sign`, `birth_date` |
| `DELETE /v1/me/astrology` | Remove astrology fields | — |
| `POST /v1/me/export` | Start data export; returns signed-download job state | — |
| `DELETE /v1/me` | Delete account/data; requires recent-auth header | — |
| `GET /v1/topics` | Active topics | — |
| `PUT /v1/me/topics` | Replace preferred topics atomically | `topic_ids: UUID[]` |
| `GET /v1/quotes` | Discover/search/filter editorial quotes | `q`, `topic`, `mood`, `author`, pagination |
| `GET /v1/quotes/{quote_id}` | Quote detail, save state, related quotes | — |
| `GET /v1/quotes/{quote_id}/related` | Related approved editorial quotes | `limit` |
| `POST /v1/quotes` | Create private custom quote | `text`, optional `author_display`, `source`, `topic_ids` |
| `PATCH /v1/quotes/{quote_id}` | Edit own custom quote only | same mutable fields |
| `DELETE /v1/quotes/{quote_id}` | Delete own custom quote only | — |
| `POST /v1/quotes/{quote_id}/report` | Report editorial attribution/content | `reason`, optional `detail` |
| `GET /v1/saved-quotes` | User library | `q`, `collection_id`, pagination |
| `POST /v1/saved-quotes` | Save quote / attach note | `quote_id`, optional `note` |
| `PATCH /v1/saved-quotes/{id}` | Update private note | `note` |
| `DELETE /v1/saved-quotes/{id}` | Remove saved quote | — |
| `GET,POST /v1/collections` | List/create collections | create: `name` |
| `PATCH,DELETE /v1/collections/{id}` | Rename/delete own collection | patch: `name`, `position` |
| `POST /v1/collections/{id}/saved-quotes` | Add saved quote | `saved_quote_id` |
| `DELETE /v1/collections/{id}/saved-quotes/{saved_quote_id}` | Remove from collection | — |
| `POST /v1/moods` | Record optional mood check-in | `mood` |
| `GET /v1/recommendations/daily` | Get/idempotently create today’s quote | `replace=false` |
| `POST /v1/recommendations/daily/{id}/feedback` | Improve relevance | `event: opened|saved|shared|dismissed|replaced` |
| `PUT /v1/devices/push-token` | Upsert Expo device token/settings | `token`, `platform`, `daily_time`, `enabled` |

### Example contracts

`POST /v1/quotes`:

```json
{"text":"Small steps still move you forward.","author_display":"Me","topic_ids":["8aa0…"]}
```

```json
{"id":"0b61…","text":"Small steps still move you forward.","origin":"user","visibility":"private","author":{"name":"Me"},"topics":[{"slug":"growth","name":"Growth"}],"is_saved":false,"created_at":"2026-07-14T13:00:00Z"}
```

Errors follow RFC 9457-shaped JSON: `{"type":"…/validation-error","title":"Invalid request","status":422,"detail":"…","request_id":"…"}`. Return `401` for missing/invalid identity, `403` for an authenticated but unauthorized operation, `404` without revealing another user’s resource, `409` for unique conflicts, `422` for validation, and `429` for rate limits.

### FastAPI package layout

```text
backend/app/
  main.py                 # application factory, router registration
  api/v1/                 # thin route handlers
  schemas/                # Pydantic request/response models
  services/               # recommendation, notification, export logic
  repositories/           # parameterized SQL/data access
  core/                   # config, logging, security, rate limiting
  dependencies/           # current_user, DB/session dependencies
  workers/                # scheduler-triggered jobs and receipt handling
  tests/                  # unit, API, policy/integration tests
```

## 6. Authentication flow

Supabase Auth is the identity provider. Configure Apple OAuth (iOS nonce flow), Google OAuth (native/web redirect), email magic link or password, and anonymous sign-in. Use deep links such as `moto://auth/callback` with platform-specific app links/universal links. Store only Supabase session material in `expo-secure-store`, never AsyncStorage.

```mermaid
sequenceDiagram
  participant App as Expo App
  participant Auth as Supabase Auth
  participant API as FastAPI
  participant DB as PostgreSQL
  App->>Auth: Sign in (Apple / Google / email / anonymous)
  Auth-->>App: Session: access token + refresh token
  App->>API: Request with Bearer access token
  API->>Auth: Fetch/cache JWKS and validate token
  Auth-->>API: Valid signing key
  API->>DB: Read/create profile for JWT sub
  API-->>App: Authorized response
  Note over App,Auth: Refresh session before expiry; on 401 refresh once then retry
  App->>Auth: Link guest identity after user signs in
  Auth-->>App: Upgraded authenticated identity
```

**Guest conversion:** create an anonymous Supabase user, so saved content belongs to a stable user ID. When the guest chooses a provider, link the identity to the current user/session rather than creating a second profile. If linking fails, preserve the anonymous account and show recovery guidance; never silently merge accounts.

**Account deletion:** require a fresh authenticated session (or provider re-auth), confirm in the UI, enqueue deletion/export audit records, delete product rows transactionally, revoke sessions, then delete the Supabase Auth user.

## 7. Mobile app design — Expo Router

Use Expo SDK + TypeScript, Expo Router, React Native Paper/Tamagui or a small internal design system, `@tanstack/react-query` for remote data, and Zustand for local app state. Use `expo-notifications`, `expo-secure-store`, and Expo Link/Apple/Google auth integrations.

### Folder structure

```text
mobile/
  app/
    _layout.tsx                    # providers, theme, root stack
    index.tsx                      # auth/onboarding redirect
    (auth)/sign-in.tsx
    (auth)/callback.tsx
    (onboarding)/welcome.tsx
    (onboarding)/interests.tsx
    (onboarding)/notifications.tsx
    (onboarding)/astrology.tsx
    (tabs)/_layout.tsx
    (tabs)/home.tsx
    (tabs)/discover.tsx
    (tabs)/library.tsx
    (tabs)/settings.tsx
    quote/[id].tsx
    collection/[id].tsx
    custom-quote/new.tsx
    custom-quote/[id].tsx
    settings/notifications.tsx
    settings/privacy.tsx
  src/
    api/                           # typed HTTP client and endpoint functions
    auth/                          # Supabase client, session provider, guards
    components/                    # reusable UI components
    features/                      # home, quotes, library, collections, settings
    hooks/                         # query/mutation hooks
    stores/                        # Zustand UI-only stores
    theme/                         # tokens and components
    types/                         # shared TS types
    utils/                         # date, sharing, analytics helpers
  app.json
  eas.json
```

### State management

| State kind | Tool | Rule |
| --- | --- | --- |
| Server state | TanStack Query | API is source of truth; cache keys such as `['quote', id]`, `['savedQuotes', filters]`, `['dailyRecommendation', date]`; invalidate/update after mutations |
| Auth/session | React context backed by Supabase | Subscribe to Auth changes; expose `session`, `user`, `isLoading`; tokens remain in SecureStore |
| UI-only state | Small Zustand stores | Draft text, selected filters, pending share card; do not duplicate API entities |
| Form state | React Hook Form + Zod | Validate before mutation; show API field errors |
| Durable preferences | Server profile/device endpoint | Cache locally only for responsiveness; reconcile with server |

Apply optimistic updates only to reversible operations such as save/unsave and collection membership. Custom quote creation/deletion, profile edits, and recommendation replacement wait for server confirmation. Persist the React Query cache only for non-sensitive, short-lived quote discovery data; do not persist notes, mood history, tokens, or astrology fields in plaintext device storage.

### Navigation structure

```mermaid
flowchart TD
  R[Root Stack] --> G{Session?}
  G -->|No| A[Auth Stack\nSign in · callback]
  G -->|Yes, incomplete| O[Onboarding Stack\nWelcome → Interests → Notifications → Astrology optional]
  G -->|Yes, complete| T[Tab Navigator]
  T --> H[Home]
  T --> D[Discover]
  T --> L[Library]
  T --> S[Settings]
  H --> Q[Quote detail]
  D --> Q
  L --> Q
  L --> C[Collection detail]
  L --> N[New custom quote]
  N --> E[Edit custom quote]
  S --> P[Privacy]
  S --> NS[Notification settings]
```

The tab bar has Home, Discover, Library, and Settings. Creation is a prominent action within Library and Home rather than a fifth tab. Quote and collection detail pages are root-stack modal/card routes so any tab can open and dismiss them without losing tab state. Notification deep links route to `quote/[id]`, falling back to Home when a quote is unavailable.

## 8. Security and privacy considerations

| Risk | Mitigation |
| --- | --- |
| Unauthorized data access | Validate Supabase JWT on every request; derive identity from `sub`; object-level authorization; RLS; return opaque 404s for others’ resources |
| Credential leakage | Service role key server-only; SecureStore for mobile session; secret scanning; rotation procedure; no tokens in logs or analytics |
| Sensitive profile data | Astrology opt-in and deletable; collect no birth time/location for MVP; mood history private; minimize retention and analytics fields |
| Injection/XSS/content abuse | Pydantic length/enumeration validation, parameterized SQL, render quote text as text (no HTML), moderation/review for editorial imports, rate-limit create/report endpoints |
| OAuth attacks | Verify state/PKCE/nonce, exact redirect allowlist, HTTPS universal links/app links, validate JWT issuer/audience/algorithm/expiry |
| Push privacy | Push body contains generic text or a short quote only when user opts in; no mood, name, or astrology data; deactivate invalid tokens from Expo receipts |
| Excessive access | Least-privilege deployment identities; separate environments/projects; admin endpoints require role claim plus audit event |
| Availability/abuse | Per-user/IP rate limits, request size limits, timeouts, structured monitoring, backups and restore test, idempotency for notification jobs |
| Data lifecycle | Account deletion and export, database backup retention documented, automatic inactive-device-token cleanup, retention policy for raw mood events |

Before release, complete threat modeling, dependency/license review, mobile permission review, RLS policy tests with multiple users, API authorization tests, and a privacy-policy/legal review of quote licensing and analytics providers.

## 9. MVP implementation plan — eight weekly milestones

| Week | Deliverable | Exit criteria |
| --- | --- | --- |
| 1 | Foundations | Repositories, CI, lint/type/test setup, Expo shell, FastAPI health endpoint, dev/staging Supabase projects, migrations, design tokens |
| 2 | Identity and onboarding | Email/Apple/Google/anonymous Auth, SecureStore session handling, deep links, profile trigger, interests and notification-preference onboarding |
| 3 | Quote catalog and discovery | Content-import/admin path, authors/topics/quotes schema, editorial review status, search/filter/detail API and Discover UI; source attribution shown |
| 4 | Personal library | Save/unsave, private notes, custom quote CRUD, collections APIs/screens, RLS and object-authorization test coverage |
| 5 | Personalization | Mood check-ins, daily recommendation service with 90-day exclusion, Home experience, feedback events, deterministic recommendation tests |
| 6 | Notifications and sharing | Expo token registration, scheduler job, push receipts, local-time delivery tests, notification deep links, native share card/text |
| 7 | Privacy, quality, and observability | Astrology feature flag/settings/delete action, export/delete account flow, rate limits, monitoring, analytics events, accessibility pass, load/security tests |
| 8 | Release candidate | TestFlight/internal Android build, seeded content QA, device matrix testing, store metadata/privacy disclosures, incident/runbook, production migration and go/no-go |

### Definition of done

Each feature ships with typed contracts, unit tests for business rules, API integration tests for authorization and validation, mobile happy/error states, analytics events that exclude private content, accessibility labels, and updated API/schema documentation. The release candidate must satisfy every PRD MVP acceptance criterion on a physical iOS and Android device.

## 10. Open implementation decisions

- Choose the production host and scheduler provider (e.g., Cloud Run + Cloud Scheduler, Fly + managed cron, or equivalent) before Week 1.
- Confirm commercial/public-domain quote sources and import-review workflow before seeding production.
- Decide whether daily notifications show full quote text or a privacy-preserving “Your Moto quote is ready” message by default.
- Confirm supported locales; full-text search configuration and date/time formatting depend on that decision.
