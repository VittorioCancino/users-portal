# User Portal

Standalone Next.js portal for user self-service flows in the IdP platform.

## Purpose

This app starts as the registration-code UI:

1. A user enters a registration code.
2. The portal asks the resource server to validate the code.
3. If valid, the user completes profile/password setup.
4. The resource server creates the user and credential.
5. The user can then sign in through Hydra via `login-server`.

Longer term, this app can grow into account management: profile updates,
password changes, recovery flows, and user-facing service access settings.

## Boundary

- This app owns UI and server-side form orchestration.
- `resource-server` owns users, credentials, roles, registration code validation,
  and user creation.
- `login-server` remains only the Hydra login/consent challenge UI.
- `auth-server` remains only the Hydra OAuth2/OIDC server.

## Setup

```bash
cp .env.example .env
bun install
bun run dev
```

Default local URL: `http://localhost:3004`.

## Commands

```bash
bun run dev
bun run build
bun run start
bun run lint
```
