# 🇪🇺 Age Verification

**Project website:** [Age Verification landing page](https://moswebgr.github.io/Age-Verification/)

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

The repository now includes an initial Node.js/PostgreSQL API foundation and a WordPress plugin with server-side result confirmation and a signed-cookie content gate. It is still an early development build: the EU proof verifier and production hardening are not complete. See `services/api/README.md` and the plugin instructions before deployment.

The repository currently contains:
- An embeddable JavaScript popup SDK in `packages/widget/ageverify.js`.
- A proposed API contract and integration guide in `docs/integration.md`.
- An EU interoperability strategy in `docs/eu-interop.md`.
- A cross-CMS and cross-platform integration strategy in `docs/platform-compatibility.md`.
- Social-network integration constraints and partner checklist in `docs/social-platforms.md`.
- A framework-neutral custom element in `packages/widget/ageverify-element.js`.
- A WordPress integration starter specification in `integrations/wordpress/README.md`.
- An initial WordPress shortcode plugin in `integrations/wordpress/ageverify/`.
- An initial Elixir/Nostrum Discord bot integration in `integrations/discord-elixir/`, with `/verify` and `/verify_status` commands and authenticated partner-session API support.
- A Python server-side SDK and Django helpers in `integrations/python/`, including session creation, authoritative result lookup, and a server-side `age_required` decorator.
- A Node.js/PostgreSQL API service, schema, app provisioning script and container setup in `services/api/`.
- The API and SDK roadmap in `docs/api-and-sdk-roadmap.md`.

The API now supports short-lived sessions, origin allow-lists, browser session tokens, internal verifier completion, and authenticated server-to-server result retrieval. However, the EU wallet / mdoc / OpenID4VP proof verifier, trusted issuer list validation, production deployment hardening, and end-to-end conformance testing are **not implemented yet**. The authorization page explicitly refuses verification until a real verifier is configured. Do not use a browser SDK event as proof of age or as the sole access-control mechanism.


## API contract and implementation status

- [OpenAPI 3.1 specification](services/api/openapi.yaml) describes the current HTTP API.
- [Implementation status and production gates](docs/implementation-status.md) separates implemented functionality from production blockers.
- [EU Proof of Age verifier plan](docs/eu-proof-of-age-verifier.md) records the required protocol, trust checks, and negative tests.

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

## Social platform UI preview

<p align="center">
  <img src="docs/assets/ageverify-social-preview.gif" alt="Browser recording of the AgeVerify age-check flow embedded in a social platform feed" width="760" />
</p>
<p align="center"><em>Real browser capture of the demo interface: social feed → AgeVerify popup → wallet handoff screen → age-result screen.</em></p>

> **Demo-only notice:** The GIF records the actual rendered prototype UI in a browser. The wallet handoff and success screen are illustrative states; they do not perform a live EUDI Wallet transaction or verify a real person's age. The production verifier is still under development.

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

See [Social platform integration](docs/integration.md) for the API contract and security requirements. The WordPress plugin is in [integrations/wordpress/ageverify](integrations/wordpress/ageverify/); API setup is documented in [services/api/README.md](services/api/README.md). For the broader CMS and social-network matrix, read [Platform compatibility](docs/platform-compatibility.md) and [Social platform integrations](docs/social-platforms.md).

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
- [x] Implement the initial verification session API and PostgreSQL schema.
- [x] Add authenticated relying-party result retrieval.
- [x] Add WordPress shortcode plugin, authenticated result confirmation, and signed-cookie content gate.
- [ ] Integrate the EU age-verification blueprint.
- [ ] Implement trusted issuer metadata and credential validation.
- [ ] Implement and integrate the EU age-verification proof verifier and trusted-list validation.
- [ ] Add platform dashboard, app registration, keys, and policy configuration.
- [x] Publish initial OpenAPI 3.1 contract and authenticated server-to-server result API.
- [ ] Complete WordPress end-to-end testing, page-cache bypass guidance, and production security review; then Drupal and Joomla modules.
- [ ] Add Shopify/Wix integration recipes subject to their platform capabilities and reviews.
- [ ] Complete Python/Django end-to-end testing and production hardening; add server SDKs for PHP, Java, and .NET.
- [ ] Add native mobile SDKs and wallet handoff.
- [ ] Complete and test the Elixir Discord integration, including Discord deployment, role-policy controls, and proof-verifier-backed results.
- [ ] Build official social-platform integrations only where APIs/partner programmes permit them.
- [ ] Complete conformance, penetration, accessibility, and privacy reviews.

## License

Licensed under the [Apache License 2.0](LICENSE). You may use, modify, and redistribute the project in accordance with its terms.

---

<p align="center">🇪🇺 <strong>Built openly, with privacy and interoperability in mind.</strong></p>
