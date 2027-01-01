# Production readiness plan

**Release decision: NO-GO.** The current repository is an early-development foundation, not a production age-verification service. Do not use it to make real access-control decisions until every release gate below has evidence attached.

## Confirmed blockers in the current implementation

- `GET /authorize/:sessionId` is a placeholder that returns HTTP 503. It does not initiate a wallet presentation or verify age.
- There is no implemented EU Age Verification Blueprint / EUDI Wallet proof verifier, trusted issuer metadata pipeline, credential-status validation, or protocol conformance evidence.
- The internal completion endpoint accepts a boolean from a trusted adapter. The repository does not yet contain that adapter, so this endpoint alone is not proof of age.
- There are only focused unit tests for utility functions. There are no API/database integration tests covering relying-party registration, session lifecycle, browser origin checks, authorization, replay, or result retrieval.
- The in-memory rate limiter is process-local, resets on restart, and is not suitable as the production abuse-control layer for horizontally scaled deployments.
- The current Docker Compose file contains local-only credentials and publishes the database port. It is for development, not production.
- No operational evidence is present for backups/restore, monitoring/alerting, key rotation, incident response, penetration testing, accessibility, or privacy review.

## Release gates

### 1. Verifier and wallet interoperability — BLOCKING
- Select and pin the supported EU blueprint / EUDI Wallet protocol and credential profiles.
- Implement the wallet handoff and server-side verifier; never mark a session verified from a browser event or client-supplied boolean.
- Validate trusted issuer, proof signature, credential status/revocation, expiry, audience, nonce, transaction binding, and one-time use.
- Publish and maintain issuer trust metadata with authenticated updates and rollback protection.
- Implement jurisdiction/provider capability discovery. Show only methods actually available for the user's country and relying-party configuration.
- Obtain provider/issuer registrations, agreements, and required approvals. Google Wallet or national government-wallet support must be enabled only where an official issuer/API and legal access exist; do not imply universal availability.
- Pass the relevant protocol conformance and interoperability test suites.

### 2. API and data security — BLOCKING
- Add database-backed/distributed rate limiting, quotas, abuse detection, and bounded cleanup.
- Add CSRF/state protection for browser handoff, strict callback allow-lists, idempotency, cancellation, and replay tests.
- Enforce production HTTPS URLs and fail startup on missing/weak secrets or unsafe configuration.
- Add secret/key rotation and a documented recovery process. Never log tokens, proofs, identity attributes, or full credential payloads.
- Add database constraints and retention/deletion jobs; store only the minimum age-threshold outcome and operational metadata.
- Add request correlation IDs, structured redacted logs, security headers, and safe error responses.
- Add API integration tests against an ephemeral PostgreSQL instance and concurrency/race tests for session completion.

### 3. SDKs and integrations — BLOCKING
- Verify browser SDK behavior with popup blockers, third-party-cookie restrictions, CSP, Safari/iOS, Android, and accessibility tools.
- Run Python SDK and Django tests against a real test API; publish package metadata, typed/documented interfaces, and supported-version policy.
- Run Elixir/Discord tests against mocked and staging API responses; add bot deployment, permission minimisation, role-policy tests, and failure handling.
- Test the WordPress plugin with supported WordPress/PHP versions, caching plugins, multisite, REST nonce/CSRF, and server-side enforcement.
- Add integration contract tests so all SDKs share the same API semantics.

### 4. Operations and release engineering — BLOCKING
- Production deployment must use managed PostgreSQL with TLS, private networking, least-privilege credentials, automated backups, and tested restore.
- Add liveness/readiness probes, metrics, dashboards, alerts, log retention, and an on-call/incident process.
- Add dependency and container scanning, secret scanning, SBOM generation, pinned/reviewed CI actions, and release provenance.
- Add staging environment, migration rollback plan, load test, disaster-recovery exercise, and documented SLOs.
- Publish versioned API/SDK releases and a changelog; protect the release branch and require passing CI/review.

### 5. Privacy, legal, and accessibility — BLOCKING
- Complete data-flow mapping, controller/processor roles, lawful-basis analysis, DPIA screening, retention schedule, deletion process, and processor agreements as applicable.
- Complete independent security/privacy review and age-assurance effectiveness assessment.
- Provide accessible wallet handoff and fallback/error journeys, tested with keyboard and screen readers.
- Document country-by-country availability and limitations. No claim of EU certification, government endorsement, or universal wallet support without evidence.

## Minimum release evidence

A production release requires all of the following attached to a tagged release:
1. Verifier architecture and protocol/profile versions.
2. Passing conformance/interoperability report and negative-test report.
3. Security assessment and remediation record.
4. API + SDK integration test reports.
5. Backup/restore, load, and failure-recovery test reports.
6. Privacy/legal review sign-off and published data-retention policy.
7. Operations runbook, alerting ownership, and rollback procedure.

Until then, label the project **early development / not production-ready** and use only synthetic test data in isolated environments.
