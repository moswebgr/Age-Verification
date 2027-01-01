# Social platform integration

The intended integration is a hosted, user-consented popup flow. A social platform embeds the small browser SDK; the platform never receives identity documents or the user's full date of birth. It receives a server-side verification outcome for the requested age threshold.

## Important status

The repository includes an initial Node.js/PostgreSQL session API and a WordPress integration. The EU wallet proof verifier and live government/wallet connections are **not implemented yet**. The browser SDK is an early integration client; do not use its completion event as an access-control decision.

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
  "jurisdiction": "EU"
}
```

Response:

```json
{
  "session_id": "opaque-random-id",
  "session_token": "one-time-browser-bearer-token",
  "authorization_url": "https://verify.example/authorize/opaque-random-id",
  "status_url": "/v1/sessions/opaque-random-id",
  "expires_at": "2027-01-01T12:05:00.000Z"
}
```

### Server-to-server integrations

Bots and other trusted server integrations must create sessions through `POST /v1/partner/sessions`, using both `X-AgeVerify-App: <app_id>` and `Authorization: Bearer <server_api_key>`. The JSON body accepts `minimum_age`, `purpose`, and optional `jurisdiction`. The API returns a short-lived session ID, hosted authorization URL, and expiry time.

This route is intended for backend integrations such as the Elixir Discord bot. Never place the partner API key in Discord command options, browser code, or public repositories. See [the Discord Elixir integration](../integrations/discord-elixir/README.md).

### Poll session

`GET /v1/sessions/{session_id}`

Possible responses:

```json
{ "status": "pending" }
{ "status": "verified" }
{ "status": "denied" }
{ "status": "expired" }
{ "status": "failed" }
```

The API creates an opaque, short-lived browser token and binds the session to the relying party, requested age threshold, purpose, and expiry. The browser token authorises status polling only; it is not proof of age. The trusted EU proof verifier is not implemented yet. After it validates issuer trust, cryptographic signature, credential status/revocation, audience, one-time use and replay protections, it may call the internal verifier completion endpoint. The relying party backend retrieves the authoritative minimal result from `GET /v1/partner/sessions/{session_id}/result` using its server-side API key.

## UX requirements

- Explain why the age check is required and which age threshold is requested before opening the wallet/verification flow.
- Let users cancel.
- Do not request or store identity documents in the social platform.
- Do not silently downgrade to date-of-birth self-declaration if verification fails.
- Provide accessible keyboard navigation, screen-reader labels, localisation, and clear failure/retry messages.

## Integration security checklist

- [x] Register each relying party and exact allowed browser origin using the API provisioning script.
- [x] Authenticate partner result retrieval with per-application server credentials; rotate secrets.
- [x] Apply exact-origin CORS checks and short-lived opaque browser sessions.
- [ ] Add production-grade distributed rate limiting and proxy-aware IP configuration.
- [ ] Enforce the result on the platform backend, never only in JavaScript.
- [ ] Rate-limit session creation and polling.
- [ ] Avoid logging credentials, birth dates, document data, or wallet presentations.
- [ ] Complete DPIA, GDPR role assessment, retention policy, and security review.
