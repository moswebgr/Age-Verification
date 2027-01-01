# EU Proof of Age verifier implementation plan

This document defines the engineering contract for the relying-party verifier. It does not claim the verifier already exists.

## Required work
1. Pin a specific release of the European Commission Age Verification Blueprint technical specification and AV profile.
2. Implement the supported remote presentation protocol: W3C Digital Credentials API where supported and OpenID4VP fallback as specified by the selected profile.
3. Parse and validate the specified ISO mdoc Proof of Age credential and exact document type, namespace and claims. Do not accept generic identity credentials as age attestations.
4. Validate the Attestation Provider against the Commission-managed trusted list using its actual signature, trust-anchor, update and freshness rules.
5. Validate issuer signature, credential status, expiry, audience/client identifier, nonce, response binding, transaction/session binding, one-time use and replay protection exactly as required by the pinned profile.
6. Evaluate only the requested age predicate and return a minimal boolean to the relying party.

## Service boundary
The protocol adapter is a separate module/process with a narrow interface:
- Input: an outstanding server-created verification session and protocol response.
- Output: a typed internal result containing age_threshold_met, an opaque non-identifying verifier reference, and a machine-readable failure reason.
- Never accept a browser-supplied boolean as trusted.
- Restrict the internal completion endpoint to the verifier network identity and rotate its credentials.
- A session transitions from pending exactly once; expired, denied, consumed or completed sessions cannot be replayed.

## Required negative tests
Unknown issuer; invalid signature; malformed mdoc; wrong document type; missing age claim; expired or revoked/status-invalid credential; wrong audience; missing/wrong nonce; wrong session binding; replay; false predicate; stale or invalid trusted list; and trust-service/network failure. All failures must fail closed.

## Out of scope for the relying-party verifier
Credential issuance, wallet app distribution, government identity proofing, issuer accreditation, and EU certification require separate roles, governance and official onboarding.


## Pinned baseline references reviewed (2027-01-01)

Use the Commission's currently published Age Verification Blueprint technical portal as the normative source and pin an immutable specification release/commit in the implementation before writing protocol code:

- Technical specification: https://ageverification.dev/Technical%20Specification/architecture-and-technical-specifications/
- Normative AV Profile, Annex A: https://ageverification.dev/av-doc-technical-specification/docs/annexes/annex-A/annex-A-av-profile/
- Official specification source repository: https://github.com/eu-digital-identity-wallet/av-doc-technical-specification
- Commission overview and current implementation status: https://digital-strategy.ec.europa.eu/en/policies/eu-age-verification

The profile describes ISO mdoc, document type `eu.europa.ec.av.1`, namespace `eu.europa.ec.av.1`, and the boolean age attributes `age_over_18` / `age_over_NN`. Presentation uses the profiled W3C Digital Credentials API and OpenID4VP fallback. Issuance uses OpenID4VCI. Do not invent claim names, namespaces, cryptographic suites, client metadata, request formats, or trust-list parsing rules; derive them from the pinned profile and its referenced standards.

The Commission's current public overview describes the blueprint as feature-ready and states that it is intended to reveal only whether the threshold is met. Its current rollout and trust framework status must be rechecked before each production release. The specification itself notes that some capabilities may not yet be implemented in the reference toolbox.

## Immediate implementation sequence

1. Import or adapt the official verifier/reference libraries where their licence and architecture permit; avoid implementing ISO mdoc cryptography from scratch.
2. Pin profile/specification revision, dependencies, trust-list schema and signing roots; record provenance and update procedure.
3. Build a verifier adapter with explicit protocol state machine and strict session/nonce/audience binding.
4. Implement trust-list signature, issuer authorization and freshness validation from the official specification.
5. Implement mdoc device response and issuer-authentication validation with official test vectors.
6. Implement Digital Credentials API request flow and OpenID4VP fallback, including browser capability negotiation.
7. Add one-time presentation consumption, replay cache, distributed rate limiting, structured privacy-safe audit events and key rotation.
8. Add interoperability tests against official Commission/Member State test environments before enabling production traffic.

Do not expose a production "verified" outcome until all required checks pass. A missing trust list, stale trust data, unsupported profile, cryptographic error, or unavailable status dependency must fail closed.
