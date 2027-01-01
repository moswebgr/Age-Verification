# Age Verification — Discord integration (Elixir)

An Elixir Discord bot built with [Nostrum](https://hexdocs.pm/nostrum/) that starts and checks Age Verification sessions through the authenticated partner API.

## Commands

- `/verify` — creates a short-lived session and returns a private verification link and session ID. The minimum age defaults to 18.
- `/verify_status session_id:<id>` — checks the authoritative server-side result.

Responses are ephemeral. The bot does not ask users to post identity documents, dates of birth, or credentials in Discord.

## Architecture

Discord slash command → Elixir/Nostrum bot → authenticated AgeVerify partner API → hosted verification URL.

The bot uses the relying-party API key only on its server. It never trusts a Discord message, redirect parameter, browser callback, or user-provided boolean as proof of age. The result is read from `GET /v1/partner/sessions/{sessionId}/result`.

## API prerequisite

This integration uses the server-to-server endpoint `POST /v1/partner/sessions`. Deploy the matching AgeVerify API version and provision a relying party using the existing app provisioning process. Keep the API key private.

**Important:** The current repository does not yet include a production EU wallet / credential proof verifier. The hosted authorization page explicitly reports that no verifier is configured. Therefore the Discord bot can create sessions and report their real API status, but it cannot independently verify a person's age or grant a verified role until a trusted proof verifier is implemented, configured, and tested.

## Setup

Requirements: Elixir 1.14+, Erlang/OTP, a running AgeVerify API, and a Discord application/bot.

1. In the Discord Developer Portal, create an application and bot. Enable the `applications.commands` scope when inviting it to a server. The bot only needs the `bot` and `applications.commands` OAuth2 scopes for this integration.
2. Copy `.env.example` to `.env` and set the variables. Export them in the shell or load them with your deployment secret manager; do not commit `.env`.
3. Configure the API URL, public app ID, and server-side API key.
4. From this directory, install and start:

```sh
 mix deps.get
 set -a && . ./.env && set +a
 mix run --no-halt
```

5. For development, set `DISCORD_GUILD_ID` so slash commands are registered immediately. If it is blank, commands are registered globally and may take time to appear.

## Security notes

- Use HTTPS for the AgeVerify API in production.
- Store `DISCORD_BOT_TOKEN` and `AGEVERIFY_API_KEY` in a secret manager.
- Do not log tokens or API credentials.
- Do not add a Discord role based on a client-side event. Role automation must be added only after the backend returns an authoritative result from a completed, trusted proof verification.
- Apply Discord-specific retention and privacy notices before deployment.

## Development status

This is an initial Discord integration. It requires the partner-session API endpoint added alongside this package. It is not a certification, legal-compliance claim, or substitute for the unfinished proof verifier.
