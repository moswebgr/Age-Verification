# AgeVerify API service

Node.js 20+ / Express / PostgreSQL service for short-lived age-verification sessions.

## Local development

```sh
cp .env.example .env
docker compose up --build
```

The Compose database applies `migrations/001_initial.sql` on first initialisation. The local Compose secrets are for development only.

## Register a relying platform

With the API database available, provision a platform. Example:

```sh
APP_ID=example-social APP_NAME="Example Social" \
APP_ORIGINS=https://social.example \
DATABASE_URL=postgres://ageverify:change-me@localhost:5432/ageverify \
npm run provision:app
```

Store the printed API key in the platform's server-side secret manager. It is shown only once. Never put it in JavaScript, mobile app bundles, or public repositories.

## API

### Create browser session

`POST /v1/sessions`

Headers: `X-AgeVerify-App: <public-app-id>`, browser-generated `Origin`.

Body: `{"minimum_age":18,"purpose":"social-platform-access","jurisdiction":"EU"}`.

Returns a random session ID, a one-time browser session bearer token, an authorization URL and a status URL. The public `app_id` is also sent as a query parameter so the API can validate browser CORS preflight requests (it is not a secret). The bearer token is held only by the browser SDK and is never the relying-party API key.

### Read browser session state

`GET /v1/sessions/{session_id}`

Header: `Authorization: Bearer <session_token>`.

Returns only `pending`, `verified`, `denied`, `expired`, or `failed`.

### Create a session from a server integration

Trusted server integrations (including the Discord bot) create sessions with:

`POST /v1/partner/sessions`

Headers: `X-AgeVerify-App: <app_id>`, `Authorization: Bearer <server_api_key>`.

Body: `{"minimum_age":18,"purpose":"discord-community-access","jurisdiction":"EU"}`.

The endpoint returns a short-lived `session_id`, `authorization_url`, and `expires_at`. It is server-to-server only and must never be called with a public/browser API key. The API key remains on the integration server.

### Retrieve authoritative partner result

`GET /v1/partner/sessions/{session_id}/result`

Headers: `X-AgeVerify-App: <app_id>`, `Authorization: Bearer <server_api_key>`.

The platform backend receives `age_threshold_met` only after a verifier adapter has completed the proof validation. A browser event is never authoritative.

### Internal verifier adapter

After validating the actual proof cryptographically, a trusted server-side adapter may call:

`POST /v1/internal/sessions/{session_id}/complete`

Header: `X-Internal-Verifier-Token: <server_secret>`.

Body: `{"age_threshold_met":true,"verifier_reference":"opaque-reference"}`.

This endpoint is an internal trust boundary, not a proof validator. Never call it based on a client boolean or an unverified wallet callback. Keep the token secret and restrict network access to this route in production.

## Current limitations — read before deployment

- The EU wallet / mdoc / OpenID4VP / Digital Credentials proof verifier is **not implemented**.
- `/authorize/{id}` is an explicit unavailable page; it does not approve anyone.
- The internal completion endpoint assumes a trusted adapter has already validated the proof. It does not validate issuer signatures or trusted-list membership itself.
- Rate limiting is in-process; production deployments need a shared rate limiter, proxy-aware IP configuration, TLS, monitoring, key rotation and database backups.
- Configure `PUBLIC_BASE_URL` to the public HTTPS verifier origin in production.
- For WordPress, define `AGEVERIFY_API_KEY` in `wp-config.php`; enter only the public app ID and API URL in the plugin settings. The plugin's `[age_verify_gate]` cookie is signed and HttpOnly, but pages using it must be excluded from full-page caches.
- Run migrations through a controlled migration process in production; do not rely on the Compose init hook.

This service is an early backend foundation, not a certified or production-ready age verification service.


## Browser result integrity

The browser session-status endpoint returns `age_threshold_met` only after a session reaches `verified`. The browser SDK must require this field to be exactly `true` before resolving its UX promise as successful. A `verified` proof that does not meet the requested threshold must never be treated as access approval. The relying platform must still retrieve the authoritative result from its authenticated server-side partner endpoint; browser events and SDK promises are not an access-control trust boundary.
