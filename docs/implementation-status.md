# Implementation status and production gate

Last reviewed: 2027-01-01.

## Implemented foundation
- Node.js / Express / PostgreSQL session service.
- Per-relying-party API-key hashes and exact-origin allow-list.
- Short-lived browser session tokens stored as hashes.
- Authenticated server-to-server session creation and authoritative result retrieval.
- Internal verifier callback boundary (not a credential verifier).
- Browser SDK, Python/Django helpers, Elixir/Nostrum Discord starter, and WordPress plugin.
- OpenAPI 3.1 contract for the current HTTP surface.
- Unit tests for cryptographic helper and origin-validation functions.

## Not production-ready
- No live EU Proof of Age credential verifier is wired into the API.
- No Commission trusted-list fetch, signature verification, trust-anchor management, or freshness policy is implemented.
- No mdoc / OpenID4VP / Digital Credentials API presentation transaction is implemented in this API.
- No issuer onboarding or EUDI relying-party registration has been completed.
- The in-memory rate limiter is unsuitable for horizontally scaled production.
- No end-to-end or official blueprint conformance test result is claimed.
- No legal assessment, DPIA, certification, or regulatory approval is claimed.

## EU implementation target
Pin the exact current European Commission Age Verification Blueprint technical specification and AV profile before implementing protocol code. Implement its Proof of Age data model, document type, remote presentation profile, mdoc validation, and Attestation Provider validation against the Commission-managed trusted list.

Fail closed for untrusted issuers, malformed or invalid signatures, invalid credential status, expiry, wrong audience, missing or incorrect nonce, wrong session binding, replay, and a false age predicate. Never infer age from a browser callback, self-declared date of birth, or an unverified redirect.

## Release gates
1. Pin and review the exact technical specification/profile version.
2. Pass positive and negative cryptographic test vectors.
3. Test issuer trust, status/revocation, expiry, nonce, audience, transaction binding and replay.
4. Ensure browser events cannot approve access.
5. Add distributed rate limiting, proxy configuration, key rotation, abuse monitoring and alerting.
6. Review retention/deletion, data protection roles, DPIA and privacy notices with qualified counsel.
7. Pass end-to-end interoperability and relevant official conformance tests.
8. Complete deployment, backup/restore drills, incident response and security review.

Until then, the service must identify itself as early development and must not grant access through a demo or placeholder verifier.
