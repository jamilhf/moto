# Moto API — Postman QA setup

Import [`postman/Moto API.postman_collection.json`](./postman/Moto%20API.postman_collection.json)
into Postman. The collection intentionally includes no keys, tokens, or test
credentials.

Set these collection variables in Postman:

| Variable | Local Mac value | Physical-device value |
| --- | --- | --- |
| `api_base_url` | `http://127.0.0.1:8000` | `http://192.168.100.98:8000` while the API runs on this Mac |
| `supabase_url` | Your Supabase project URL | same |
| `supabase_publishable_key` | Your Supabase publishable key | same |
| `test_email` | A dedicated QA email account | same |
| `test_password` | That account's password | same |

## Run order

1. Start the API: `cd backend`, source `.env`, then run Uvicorn on port 8000.
2. Send **GET /health**. Expect `200` and `{"status":"ok"}`.
3. Send **Supabase - password login**. It stores `access_token` in a collection
   variable; do not save that token in a shared Postman workspace.
4. Send **GET /v1/me - authenticated**. Expect `200` with the Supabase user ID
   and `role: "authenticated"`.
5. Send **GET /v1/me - missing token**. Expect `401`.

For a new password-test account, create it through Moto's **Create account**
button first. Supabase email confirmation is enabled in the current project,
so confirm the account email before attempting the password-login request.

## Current coverage

The MVP scaffold currently exposes only `/health` and `/v1/me`. As quote,
library, collection, and recommendation routes are implemented, add positive,
validation, authorization, and cross-user test cases to this collection.
