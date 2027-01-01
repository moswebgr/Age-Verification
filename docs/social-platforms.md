# Social platform integration

This project aims to make age verification reusable by social networks. It does not claim that third-party networks can be modified by an external script.

## Integration options

| Platform environment | Integration route | Support status |
|---|---|---|
| A social network's own website/app | Official partner API or approved age-assurance interface | Proposed; requires platform cooperation |
| Community/forum software | JavaScript SDK + backend REST API | SDK/API design |
| Discord communities | Elixir/Nostrum bot with `/verify` and `/verify_status`, using authenticated partner API and hosted verification handoff | Initial code added in `integrations/discord-elixir/`; requires deployment, proof-verifier completion, and Discord policy review |
| Self-hosted social networks | Native module or server API | Documented integration route |
| Custom social network | Server SDK + REST API + web popup | Intended primary integration |
| Instagram, Facebook, TikTok, YouTube, X, Snapchat, Reddit | Only official APIs, approved partner routes, or permitted link-out flow | No native integration claimed |

## Recommended relying-party flow

1. The platform backend creates an age-verification transaction with its server credential.
2. The browser/app receives only a short-lived session reference and opens the hosted verification experience.
3. The user presents an eligible age credential/wallet proof.
4. Age Verification validates the proof and issuer trust server-side.
5. The platform backend retrieves the result over an authenticated channel.
6. The platform applies its own access policy.

The platform must not trust a JavaScript boolean, query parameter, redirect URL, or user-editable browser storage as proof.

## Partner integration checklist

- Confirm the network's developer terms permit the intended flow.
- Obtain official API / partner access where required.
- Register callback URLs, app identity, and permitted scopes.
- Agree the relying-party role, purpose, age threshold, retention, and audit model.
- Test accessibility, mobile handoff, abuse resistance, and account recovery.
- Do not use scraping, unofficial endpoints, browser automation, or credential collection.

## What this project can offer to networks

- A documented REST API and OpenAPI contract.
- A hosted, localisable verification user journey.
- Standards-based proof verification adapters.
- Server SDKs and sample integrations.
- A minimal result format that avoids sharing identity data.
- A conformance test suite and security documentation.

Native support is only declared after a working integration has been built, reviewed, and tested with the platform.
