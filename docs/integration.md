# Social platform integration

The intended integration is a hosted, user-consented popup flow. A social platform embeds the small browser SDK; the platform never receives identity documents or the user's full date of birth. It receives a server-side verification outcome for the requested age threshold.

## Important status

The browser SDK in `packages/widget/ageverify.js` is an early integration client. It expects the API contract below, but this repository does **not yet include a production verification backend or live government/wallet connections**. Do not use the demo or client result as an access-control decision until the backend validates a trusted proof and issues an authenticated result.

## Embed

Host `ageverify.js` on your own domain/CDN, then:

```html
<script src="https://YOUR-HOST/ageverify.js"></script>
<script>
  const ageVerify = AgeVerify.create({
    apiBaseUrl: "https://YOUR-AGEVERIFY-SERVER/",
    appId: "YOUR_PUBLIC_APP_ID",
    allowedAuthOrigins: ["https://YOUR-AGEVERIFY-SERVER"],
    timeoutMs: 180000
  });

  document.querySelector("#age-check").addEventListener("click", async () => {
    try {
      const result = await ageVerify.verify({
        minimumAge: 18,
        jurisdiction: "EU",
        purpose: "social-platform-access"
      });
      // This is a UI signal only. Enforce access on your own backend
      // using a signed, server-to-server verification result.
      console.log("Verification completed", result.verificationId);
    } catch (error) {
      console.error(error);
    }
  });
</script>
<button id="age-check">Verify my age</button>
```

The popup is opened directly from a user click to avoid browser popup blockers. The SDK validates the authorization origin against an explicit allow-list, uses HTTPS, disables credentialed cross-origin fetches, and polls the session status. The relying platform must not trust a browser callback as proof.

## Required server API contract

### Create session

`POST /v1/sessions`

Headers: `X-AgeVerify-App: <public-app-id>`

Body:

```json
{
  "purpose": "social-platform-access",
  "minimum_age": 18,
  "jurisdiction": "EU",
  "return_url": "https://social.example/path"
}
```

Response:

```json
{
  "session_id": "opaque-random-id",
  "authorization_url": "https://verify.example/authorize/opaque-random-id",
  "status_url": "v1/sessions/opaque-random-id"
}
```

### Poll session

`GET /v1/sessions/{session_id}`

Possible responses:

```json
{ "status": "pending" }
{ "status": "verified", "verification_id": "opaque-reference" }
{ "status": "denied" }
{ "status": "expired" }
{ "status": "failed" }
```

The backend must bind the session to the relying party, requested age threshold, purpose, nonce, expiry, and one-time state. It must validate issuer trust, cryptographic signature, credential status/revocation, audience and replay protections. A successful result must be retrievable by the relying party backend through an authenticated server-to-server endpoint or signed, short-lived token.

## UX requirements

- Explain why the age check is required and which age threshold is requested before opening the wallet/verification flow.
- Let users cancel.
- Do not request or store identity documents in the social platform.
- Do not silently downgrade to date-of-birth self-declaration if verification fails.
- Provide accessible keyboard navigation, screen-reader labels, localisation, and clear failure/retry messages.

## Integration security checklist

- [ ] Register each relying party and allowed callback/origin.
- [ ] Authenticate API calls with per-application credentials; rotate secrets.
- [ ] Enforce CSRF protection and strict CORS on the backend.
- [ ] Use cryptographically random, single-use, short-lived sessions.
- [ ] Enforce the result on the platform backend, never only in JavaScript.
- [ ] Rate-limit session creation and polling.
- [ ] Avoid logging credentials, birth dates, document data, or wallet presentations.
- [ ] Complete DPIA, GDPR role assessment, retention policy, and security review.
