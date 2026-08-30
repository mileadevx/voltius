# R7 — portal one-time token (AEGIS-0008) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Requires a server-side endpoint (issue short-lived one-time portal token); the
client-only fallback changes billing UX. Authn path.

## Draft approach
1. Preferred: `POST /v1/billing/portal-session` → `{ url, expires_in }` (server generates signed one-time URL, e.g. 60s TTL, single use). `openPortal()` becomes one call, no JWT leaves via URL. Server change lives in the voltius backend repo.
2. Client-only fallback (if server can't change): open `https://app.voltius.app/account` WITHOUT the token; the portal falls back to its own login flow. Removes the leak at the cost of a re-login in the browser.

## Test design
- `tests/portalToken.test.ts`: mock the endpoint; assert the opened URL never contains `token=` and that the fetch carried the JWT in the Authorization header (header, not URL).
- Loop closure: `sed -n '4,9p' src/utils/billing.ts` — no `?token=${...}` interpolation.

## Blast Radius (G5)
`src/utils/billing.ts` only (plus backend). Check `RolesSection`/`AuthPage` for any other token-in-URL patterns (audit found none).
