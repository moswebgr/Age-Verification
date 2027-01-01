# 🇪🇺 Age Verification

<p align="center">
  <strong>Privacy-first, open-source age assurance infrastructure</strong><br />
  An independent project by <a href="https://github.com/moswebgr">MosWeb</a>
</p>

<p align="center">
  <img alt="Project status" src="https://img.shields.io/badge/status-early%20development-orange" />
  <img alt="Open source" src="https://img.shields.io/badge/open%20source-community%20driven-blue" />
  <img alt="Privacy by design" src="https://img.shields.io/badge/privacy-by%20design-brightgreen" />
  <img alt="EU inspired" src="https://img.shields.io/badge/EU-inspired-003399" />
</p>

> **Independent project notice:** Age Verification is not an official product, service, or endorsement of the European Union or any EU institution. The European flag and EU references are used to communicate the project's intended European interoperability and privacy focus.

## 🇪🇺 Our mission

Age Verification aims to provide reusable, privacy-preserving age-assurance building blocks for social networks, online communities, forums, and other digital services.

The project is being designed around three principles:

- **Reliable age assurance:** verify an age threshold using trustworthy evidence rather than relying only on a self-declared date of birth.
- **Data minimisation:** disclose only what a relying service needs to know (for example, whether a user is over a configured threshold).
- **Open and interoperable technology:** make the implementation auditable, self-hostable, and straightforward to integrate.

## Project status

🚧 **Early development — not production-ready.**

This repository is the starting point for the project. Verification methods, threat models, APIs, integrations, and compliance work are still to be designed and implemented. Do not use this project as the sole age-control mechanism in a live service yet.

## Planned capabilities

- Configurable age thresholds and jurisdiction-aware policies.
- Verification through cryptographically verifiable credentials and trusted age attestations.
- Integration path for the European Digital Identity ecosystem, subject to supported standards, wallets, and issuer availability.
- Privacy-preserving proofs that avoid disclosing a full date of birth wherever possible.
- REST API and webhooks for relying websites and applications.
- SDKs and integration guides for common web platforms.
- Self-hosted deployment with Docker.
- Security controls including replay protection, rate limiting, key rotation, and auditability.

These are project goals, not claims that the capabilities are already implemented or certified.

## Privacy and security principles

1. Collect the minimum data required for an age-threshold decision.
2. Avoid retaining identity-document images, selfies, or full birth dates in the core service.
3. Separate identity/credential verification from the relying website wherever practical.
4. Use short-lived, audience-bound, cryptographically protected verification results.
5. Document data flows, retention periods, subprocessors, and threat assumptions before production use.

A privacy-preserving design does not by itself guarantee GDPR compliance. Deployers remain responsible for their legal basis, transparency, security, data-protection impact assessment where required, and applicable child-protection obligations.

## European interoperability

The project intends to investigate alignment with relevant European digital-identity and age-assurance specifications, including the European Digital Identity framework and applicable technical standards.

Compatibility will be claimed only for specific, implemented, tested specifications. This project is independent and is not certified, approved, or operated by the European Commission or another EU institution.

## High-level architecture (planned)

```text
User wallet / trusted issuer
          |
          | age attestation or verifiable credential
          v
Age Verification Service
          |
          | validate issuer, signature, audience,
          | expiry, revocation and replay protections
          v
Relying Party API
          |
          | threshold result (e.g. 18+)
          v
Social network / website access policy
```

The exact protocols and trust model will be documented before implementation.

## Repository roadmap

- [ ] Define scope, terminology, and threat model.
- [ ] Select the initial credential and proof formats.
- [ ] Document trust, issuer, revocation, and key-management models.
- [ ] Specify the verification API.
- [ ] Implement the core verification engine.
- [ ] Add a reference integration and developer SDK.
- [ ] Add automated tests, security review, and deployment documentation.
- [ ] Publish a clear license and contribution process.

## Contributing

Contributions, design reviews, security feedback, and documentation improvements will be welcome. Contribution guidelines will be added as the project structure takes shape.

Please **do not** publish exploitable vulnerability details in public issues. A responsible disclosure process will be documented before production deployment.

## License

No license has been selected yet. Until a license file is added, all rights are reserved by the repository owner; public visibility alone does not grant permission to reuse, modify, or redistribute the code.

---

<p align="center">
  🇪🇺 <strong>Built in Europe, openly and with privacy in mind.</strong>
</p>
