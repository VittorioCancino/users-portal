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

`idp-client.yaml` is the committed source of truth for this service's Hydra
client registration and local runtime env contract. It is safe to commit because
it describes required values but does not contain generated credentials or real
secrets.

The platform orchestrator generates the ignored `.env.local` file from
`idp-client.yaml` after registering this service in Hydra. For standalone local
development, run `./init.sh` once. If no env file exists, it creates `.env.local`
from `idp-client.yaml` and exits so you can fill `USER_PORTAL_HYDRA_SECRET`.

Then rerun:

```bash
./init.sh
```

Default local URL: `http://localhost:3004`.

## Commands

```bash
bun run dev
bun run build
bun run start
bun run lint
```
