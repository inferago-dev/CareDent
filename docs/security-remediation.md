# Security remediation deployment

The maintenance deletion endpoint and dashboard button have been removed. Database cleanup scripts remain available to operators with shell and database access. Back up the database before running any cleanup script.

## Admin access

Existing admins start with no customer scope and no new permissions. Provision each account from a trusted backend shell with the intended scope before deploying, using the environment for the correct database. The command replaces that account's permission set and scope.

```powershell
cd BACKEND
npm run admin:permissions -- --email admin@example.com --permissions customers:read,customers:write,customers:status,messages:read,messages:write,messages:delete --all-customers
```

For a support account limited to selected registered customers, use their MongoDB IDs instead of global access.

```powershell
npm run admin:permissions -- --email support@example.com --permissions customers:read,customers:status,messages:read --customer-ids 0123456789abcdef01234567
```

Global access also permits the existing cross-customer orders, quotations, service requests, invoices, documents and dashboard routes. Scoped accounts can access assigned customer records and messages linked to those customers. Guest messages require global access. Grant global access only to staff who need it. Permissions are checked against the current database user on every request. Sign in again or reload the app after changing permissions to refresh the menu.

To remove these permissions and scope, use `npm run admin:permissions -- --email support@example.com --revoke`.

Message removal now retains the record with the actor and timestamp. Customer status changes record the most recent actor and timestamp.

## Browser configuration

Set `CLIENT_URL` to the exact allowed frontend origins, comma-separated, including the production canonical origin. Browser mutations from other origins are rejected. Public contact forms still accept non-browser submissions and retain their existing rate limits. The SPA authenticates API requests with an explicit bearer token.

All API mutations now require a short-lived signed token in the `X-CSRF-Token` header. Obtain one from `GET /api/csrf` and use the returned `token` until `expiresAt` in milliseconds. The SPA handles this automatically. API integrations must also obtain and send a token. Deploy the backend and frontend together to avoid incompatible clients.

Deploy both backend and frontend changes. The frontend CSP disallows inline scripts while retaining inline styles used by the application. Analytics initialization is served as a local script. Verify sign-in, public forms, admin permissions and analytics in the deployed environment.

Run `npm test` in `BACKEND` and `npm run build` in `FRONTEND` for local checks. These tests do not modify or verify production data.
