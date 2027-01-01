# Wallet provider configuration

AgeVerify supports a provider-neutral verification flow. Developers configure the methods a relying party offers and the country-specific preference order. The browser must never choose a provider by trusting a client-supplied country or provider name; the API resolves policy from the relying-party configuration and the verified session jurisdiction.

## Provider model

A provider adapter must implement the same server-side lifecycle:

1. Create a presentation request bound to the AgeVerify session, relying party, requested age threshold, nonce, audience and expiry.
2. Return only the user-facing hand-off data required by the wallet protocol.
3. Validate the returned presentation cryptographically, including issuer trust, credential status, expiry, nonce, audience, session binding and replay protection.
4. Return only `age_threshold_met: true|false` plus a non-sensitive audit reference to the session service.
5. Fail closed on missing, unsupported or invalid proofs.

A redirect, QR scan, app launch, browser callback, user-entered date of birth or unverified QR payload is not proof of age.

## Provider identifiers

- `google_digital_credentials`: Google Wallet integration using the documented Digital Credentials API / OpenID4VP flow. The same standards-based request may be discoverable by other compatible wallets; do not assume Google Wallet is installed or silently probe for it.
- `eu_proof_of_age`: European Commission Proof of Age profile. Implement the pinned current profile, mdoc/ZK presentation requirements and Commission-managed trusted-list validation.
- `national_wallet:<country>`: country-specific adapter. Enable only after the wallet authority publishes a supported relying-party protocol and the adapter passes interoperability and security tests. A national wallet's QR/document validation feature alone does not establish that it supports remote online age verification.

## Country policy

The example configuration is a developer policy, not a statement that every listed wallet is currently available. Country codes are ISO 3166-1 alpha-2. The relying party may enable, disable and reorder methods, and set a fallback. The server must intersect this policy with the adapter's runtime availability and the verified jurisdiction. If no eligible adapter is available, return an unavailable state; never downgrade to self-declaration.

## Greece / Gov.gr Wallet

Keep `national_wallet:GR` disabled until an official third-party online age-verification presentation interface or a compatible EU Digital Credentials flow is available and implemented. The current public Gov.gr Wallet documentation describes QR-based verification of verifiable documents and an institutional process for adding documents; it does not document a general-purpose website age-verification API. Do not scrape, reverse-engineer private mobile endpoints, or treat a screenshot/QR image as a verified credential.

## Developer controls

Expose these settings in each relying party's dashboard:

- Enabled countries/jurisdictions.
- Enabled wallet methods per country.
- Preferred method order.
- Minimum age per protected resource (for example 15, 16, 18 or 21).
- Whether a standards-compatible wallet selector is used.
- Explicit fallback policy (default: none; fail closed).
- Test/sandbox versus production mode.

A platform can select its own policy. AgeVerify must not force Google Wallet, Gov.gr Wallet or any single national provider globally.

## Security and privacy

- Generate requests and sign them server-side.
- Bind every proof to one session, one relying party, one nonce, one audience and a short expiry.
- Validate issuer trust and credential authenticity using the applicable official trust framework.
- Enforce one-time use/replay protection where required by the credential profile.
- Persist the minimum audit metadata; do not store identity documents or birth dates unless a separately reviewed legal requirement demands it.
- Return only the requested age predicate to the relying party.
- A provider marked unavailable, unconfigured or untrusted must never approve a session.
