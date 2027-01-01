# Platform compatibility strategy

Age Verification is designed as a protocol and service, not as a plugin tied to one CMS.

## Integration layers

1. **Universal web integration** — framework-neutral JavaScript SDK and optional Web Component. Works on sites that permit custom JavaScript.
2. **Server API** — HTTPS/JSON REST API for any backend language or hosting environment.
3. **Server SDKs** — thin clients for Node.js, Python (initial SDK and Django helpers in `integrations/python/`), PHP, Java, and .NET. These clients authenticate platform-to-platform calls; they must never expose private API secrets in browser code.
4. **CMS extensions** — native plugins/modules that configure the public app ID, API URL, age threshold, placement, and accessibility text.
5. **Mobile integration** — native iOS/Android SDKs or standards-based app-to-wallet handoff, subject to platform and wallet capabilities.
6. **Social-network integrations** — official platform apps/API integrations only where the network exposes a supported extension, login, moderation, or age-assurance interface.

## CMS and website targets

The initial compatibility targets are:

- WordPress (native plugin)
- Drupal (module)
- Joomla (plugin/component)
- Shopify (app/theme app extension, subject to Shopify capabilities and review)
- Wix (custom app / Velo integration, subject to Wix capabilities)
- Squarespace and Webflow (embed/custom-code integration where the site plan permits it)
- Magento / Adobe Commerce (module)
- Ghost (theme integration)
- Custom PHP, Node.js, Python, Java, .NET and static sites

A CMS-specific extension is a convenience layer. The same REST API and verification policy remain authoritative across all integrations.

## Social media reality

A website owner can usually add a script or plugin to a website they control. A third-party social network controls its own clients, account systems, APIs, and enforcement. We cannot install a popup into Instagram, TikTok, Facebook, YouTube, X, Snapchat, Discord, or Reddit merely by publishing an SDK.

For each social platform, integration requires one of:
- an official partner / developer integration point;
- a supported OAuth or OpenID Connect flow;
- an official age-assurance API or approved vendor interface;
- a platform-controlled link-out / embedded web flow accepted by its policies.

Where none exists, the project can provide a documented integration proposal and a standards-based verifier endpoint, but cannot claim native support or enforce age checks inside that network.

## Security contract

- Browser code is UX only. It never makes the final access decision.
- Platform backend authenticates to Age Verification using a server-side credential.
- Every session is single-use, short-lived, and bound to app, purpose, age threshold, and nonce.
- The verifier validates the cryptographic proof, issuer trust, status/revocation, expiry, audience, and replay protections.
- Return the minimum result required, e.g. `age_over_18=true`; do not return name, ID number, or date of birth.
- CORS allow-lists are not authentication. Use server credentials and signed or authenticated server-to-server results.

## Compatibility levels

We will label each integration honestly:

- **Native** — maintained extension with automated tests for the platform.
- **SDK** — supported library / Web Component.
- **Documented** — tested integration recipe, maintained by community or partners.
- **Proposed** — integration depends on platform approval or an API not yet available.
- **Unavailable** — platform offers no supported integration path.

A compatibility badge is granted only after tests against a supported platform version. "Works with every platform" is not a valid claim.

## Implementation order

1. Stabilise API contract and threat model.
2. Add generic Web Component and accessible popup UX.
3. Build WordPress plugin as first native CMS extension.
4. Publish server SDKs and OpenAPI specification.
5. Add Drupal/Joomla modules and Shopify/Wix recipes.
6. Build official social-platform integrations only after API/partner access is confirmed.
7. Run automated compatibility, accessibility, security, and conformance tests for every release.
