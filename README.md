# 🇪🇺 Age Verification

<p align="center">
  <strong>Privacy-first, open-source age assurance for social platforms</strong><br />
  An independent project by <a href="https://github.com/moswebgr">MosWeb</a>
</p>

<p align="center">
  <img alt="Project status" src="https://img.shields.io/badge/status-early%20development-orange" />
  <img alt="Open source" src="https://img.shields.io/badge/open%20source-community%20driven-blue" />
  <img alt="Privacy by design" src="https://img.shields.io/badge/privacy-by%20design-brightgreen" />
  <img alt="EU inspired" src="https://img.shields.io/badge/EU-inspired-003399" />
</p>

> **Independent project notice:** Age Verification is not an official product, service, or endorsement of the European Union or any EU institution. The European flag and EU references communicate the project's intended European interoperability and privacy focus.

## 🇪🇺 Mission

Age Verification is being built as a reusable age-assurance service for social networks, online communities, forums, and websites. A platform should be able to add an age-check button and open a familiar verification popup, while the actual proof validation happens on a trusted backend.

**The social platform should receive an age-threshold result — for example, “over 18” — not the user's identity document or full date of birth.**

## Current status

🚧 **Early development — not production-ready.**

The repository currently contains:
- An early embeddable JavaScript popup SDK in `packages/widget/ageverify.js`.
- A proposed API contract and integration guide in `docs/integration.md`.
- An EU interoperability strategy in `docs/eu-interop.md`.
- A cross-CMS and cross-platform integration strategy in `docs/platform-compatibility.md`.
- Social-network integration constraints and partner checklist in `docs/social-platforms.md`.
- A framework-neutral custom element in `packages/widget/ageverify-element.js`.
- A WordPress integration starter specification in `integrations/wordpress/README.md`.
- The API and SDK roadmap in `docs/api-and-sdk-roadmap.md`.

The popup SDK is an integration client only. The production verification backend, wallet/issuer connections, trusted issuer validation, platform registration, and conformance testing are **not implemented yet**. Do not use the current browser SDK result as proof of age or as the sole access-control mechanism.

## How the intended flow works

```text
Social platform
  | embeds AgeVerify JS and starts a user-initiated check
  v
AgeVerify popup
  | user chooses an available wallet / age-proof method
  v
Trusted wallet or age-attestation issuer
  | returns a cryptographic proof
  v
AgeVerify verification backend
  | validates issuer, signature, expiry, status, audience and nonce
  v
Social platform backend
  | receives a minimal, authenticated age-threshold result
  v
Access policy
```

The popup is the user interface. It is not the trust anchor: verification must be performed server-side.

## European interoperability

We will **not** attempt to scrape or directly connect to every national government website. There is no single universal government-login endpoint for all EU countries. Instead, the project will follow the European Commission's age-verification blueprint and EUDI Wallet interoperability approach, and support appropriate national eID/issuer routes where they are officially available and the relying party has the required registration and legal basis.

Useful official resources:
- [European Commission — Age Verification Manual](https://ec.europa.eu/digital-building-blocks/sites/pages/viewpage.action?pageId=930451135)
- [European Commission — EUDI Wallet Toolbox](https://digital-strategy.ec.europa.eu/en/policies/eudi-wallet-toolbox)
- [European Commission — eIDAS](https://digital-strategy.ec.europa.eu/en/policies/discover-eidas)
- [EU age verification technical specifications](https://github.com/eu-digital-identity-wallet/av-doc-technical-specification)

Compatibility will be claimed only for specific, implemented and tested specifications. Protocol compatibility does not mean EU certification or automatic acceptance by every Member State.

## Quick integration preview

The intended social-platform integration is deliberately small:

```html
<script src="https://YOUR-HOST/ageverify.js"></script>
<script>
  const ageVerify = AgeVerify.create({
    apiBaseUrl: "https://YOUR-AGEVERIFY-SERVER/",
    appId: "YOUR_PUBLIC_APP_ID",
    allowedAuthOrigins: ["https://YOUR-AGEVERIFY-SERVER"]
  });

  document.querySelector("#age-check").addEventListener("click", async () => {
    const result = await ageVerify.verify({
      minimumAge: 18,
      jurisdiction: "EU",
      purpose: "social-platform-access"
    });
    // Enforce access on the platform backend, not from this browser result.
  });
</script>
<button id="age-check">Verify my age</button>
```

See [Social platform integration](docs/integration.md) for the API contract and security requirements. For the broader CMS and social-network matrix, read [Platform compatibility](docs/platform-compatibility.md) and [Social platform integrations](docs/social-platforms.md).

## Privacy and security principles

- Data minimisation and purpose limitation.
- No identity-document storage in the core service by default.
- Short-lived, one-time, audience-bound verification sessions.
- Trusted issuer, signature, credential status, expiry, and replay validation.
- Server-to-server results for relying platforms.
- Clear retention, audit, and incident-response policies.

A privacy-preserving design does not itself guarantee GDPR compliance. Deployers remain responsible for their legal basis, transparency, security, data-protection impact assessment where required, and applicable child-protection obligations.

## Roadmap

- [x] Define popup SDK integration shape.
- [x] Document the social-platform API contract.
- [x] Document the EU interoperability approach.
- [ ] Implement the verification session backend.
- [ ] Integrate the EU age-verification blueprint.
- [ ] Implement trusted issuer metadata and credential validation.
- [ ] Add authenticated server-to-server result retrieval.
- [ ] Add platform dashboard, app registration, keys, and policy configuration.
- [ ] Publish stable OpenAPI contract and authenticated server-to-server API.
- [ ] Build and test the WordPress plugin; then Drupal and Joomla modules.
- [ ] Add Shopify/Wix integration recipes subject to their platform capabilities and reviews.
- [ ] Add server SDKs for PHP, Node.js, Python, Java, and .NET.
- [ ] Add native mobile SDKs and wallet handoff.
- [ ] Build official social-platform integrations only where APIs/partner programmes permit them.
- [ ] Complete conformance, penetration, accessibility, and privacy reviews.

## License

No license has been selected yet. Until a license file is added, all rights are reserved by the repository owner; public visibility alone does not grant permission to reuse, modify, or redistribute the code.

---

<p align="center">🇪🇺 <strong>Built openly, with privacy and interoperability in mind.</strong></p>
