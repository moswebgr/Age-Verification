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
