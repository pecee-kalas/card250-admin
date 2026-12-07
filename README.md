# Card250 Admin

Internal operations dashboard for Card250. The frontend is a static React,
TypeScript and Vite application. Production hosting must remain separate from
the public game website.

## Local development

```sh
npm ci
npm run dev
```

Set `VITE_API_URL` only to configure the API origin (for example, in a local
`.env.local`). Never put `ADMIN_API_TOKEN`, administrator credentials, or any
privileged secret in a Vite variable: Vite variables are embedded in the
browser bundle.

The administrator enters the server-configured bearer token on the login
screen. The API client holds it in memory only, sends it as
`Authorization: Bearer <token>` for requests and clears it on logout, `401` or
`403`. Reloading the page requires signing in again.

## Available dashboard integrations

The current backend read API supports:

- `/api/admin/overview`
- `/api/admin/matches` with `limit` and `offset`
- `/api/admin/matches/{match_id}`
- `/api/admin/installations` with `limit`
- `/api/admin/sync` with `limit`
- `/health` and `/health/db` for minimal service/database reachability

Unsupported product, player, live multiplayer and configuration areas are
shown as not configured; they do not contain sample production data. Match
detail intentionally displays event metadata only, without raw event payloads.

See the backend [`ADMIN_API_REQUIREMENTS.md`](../card250/card250-backend/ADMIN_API_REQUIREMENTS.md)
for the response contract, current endpoint limitations and requested future
APIs.

## Validation

```sh
npm run test
npm run lint
npm run build
```
