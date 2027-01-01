# EU identity and age-assurance interoperability

## Do not integrate directly with every government website

There is no single public "government login API" that this project can call for every EU country. National eID schemes, digital identity wallets, age-attestation issuers, onboarding methods, and deployment schedules differ. A generic integration must use recognised interoperable protocols and trusted issuer metadata rather than scraping or automating national government portals.

## Preferred integration strategy

1. **EU age-verification blueprint:** implement and track the European Commission's published open-source age-verification specifications and reference implementation.
2. **EUDI Wallet / age attestations:** support the relevant presentation protocols and credential formats as specified by the current blueprint and wallet profiles.
3. **National eID schemes:** where appropriate, use a properly registered eIDAS-compatible broker or notified scheme integration for identity proofing/credential issuance. This is not the same as accepting a login session from a government website.
4. **Trusted issuer registry:** validate age attestations only from issuers that are trusted under the applicable framework. Keep trust lists and metadata current.
5. **Fallbacks:** support additional approved proofing providers only when their assurance level and legal basis are documented. Do not silently treat selfie age estimation or self-declared birth dates as equivalent to a government-backed age proof.

## Privacy target

The relying social platform should receive only a statement such as `age_over_18 = true`, bound to that platform, purpose, and session. It should not receive the user's name, national identifier, document number, or full date of birth unless a specific lawful and necessary use case requires it.

## Standards and official references

- [European Commission — Age Verification Manual](https://ec.europa.eu/digital-building-blocks/sites/pages/viewpage.action?pageId=930451135)
- [European Commission — Age Verification Blueprint and EUDI Wallet Toolbox](https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox)
- [European Commission — eIDAS](https://digital-strategy.ec.europa.eu/en/policies/discover-eidas)
- [EU age verification technical specification repository](https://github.com/eu-digital-identity-wallet/av-doc-technical-specification)

## Conformance boundary

Protocol compatibility does not automatically mean legal approval, certification, or acceptance by every Member State or platform. Before production, the implementation must pass the relevant conformance tests, use authorised/trusted issuers, complete security assessment, and establish the required registrations and legal arrangements. Country-by-country availability must be tracked from official sources.
