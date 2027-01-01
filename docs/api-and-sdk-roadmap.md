# API and SDK compatibility roadmap

## Stable public contract

The long-term integration surface should be an OpenAPI-documented HTTPS REST API with versioned routes. The existing `POST /v1/sessions` and session-status proposal is not yet a production API.

Before calling it stable, define:
- relying-party registration and server authentication;
- idempotency and rate limits;
- session creation, cancellation, expiry, and status;
- wallet / credential presentation callback;
- proof validation and trusted issuer metadata;
- authenticated result retrieval for the platform backend;
- signing-key rotation, JWKS publication, and audit events;
- error codes, retry rules, data retention, and deletion.

## SDK packages

Planned packages:
- `@ageverify/web` — browser SDK and Web Component.
- `@ageverify/node` — Node.js server client.
- `ageverify-php` — PHP server client and WordPress integration.
- `ageverify-python` — Python server client.
- `ageverify-dotnet` — .NET server client.
- Native Android/iOS packages after the wallet handoff contract is fixed.

Server SDKs must never embed platform secrets in browser/mobile distributed code. Mobile apps use public client patterns and proof-of-possession / PKCE-style protections where the selected protocol requires them.

## Test matrix

Each release should test:
- latest and previous supported major CMS versions;
- current supported PHP/Node/Python/.NET runtimes;
- Chromium, Firefox, Safari, and mobile browsers;
- popup-blocked and third-party-cookie-restricted environments;
- keyboard and screen-reader access;
- origin/callback validation, CSRF, replay, expiry, and rate limits;
- wallet protocol conformance and trusted issuer validation.

## Non-goals

- No claim of native support for closed social networks without their cooperation.
- No government-site scraping or unofficial login automation.
- No fallback to self-declared birth dates as equivalent proof.
- No identity-document collection by the relying social platform.
