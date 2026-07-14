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

## Login Routes

The root route `/` is the service maintainer portal. The maintainer account is
created by the platform service bootstrap flow from this service's
`idp-client.yaml` contract, so it does not require a pre-existing normal user in
the resource server.

The maintainer login button starts Hydra with:

```text
acr_values=maintainer-account
```

Hydra then routes the login challenge through `login-server`, which validates the
maintainer credentials against `resource-server`. After login, user-portal lands
the session at `/account/maintainer` instead of the normal `/account` workspace.
The normal workspace still expects a regular user account and service role data.
The maintainer workspace provides the bootstrap actions for creating resource
server users, enrolling created users into the user-portal service with the
default `user` role, and assigning an existing user as a user-portal
administrator.

Normal users and service administrators start from `/login`, which starts Hydra
with:

```text
acr_values=user-account
```

Successful normal user login lands at `/account`. Administrators are normal users
with user-portal service roles, not maintainer accounts.

From the platform root, print generated maintainer credentials with:

```bash
make get-credentials
```

After changing this service's OAuth scopes, regenerate Hydra clients and local
env files from the platform root before testing maintainer actions:

```bash
make register-clients
make bootstrap-services
```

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
