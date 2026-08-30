# R4 — http egress policy (AEGIS-0001, folds in 0015 CSP ws/wss) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Default-deny egress touches the authn-adjacent network layer and the self-hosted
story: a wrong allowlist bricks cloud login on custom `server_url` instances and
user-added plugin sources. Needs a maintainer product call on the policy shape.

## Draft approach
1. New module `src-tauri/src/commands/egress.rs`: single `fn egress_allowed(url: &Url, class: EgressClass) -> Result<(), String>` where `EgressClass = Cloud | PluginFetch | PluginHttp`. Cloud = exact host of the account's `server_url` (read from keychain at call time, cached). PluginFetch/PluginHttp = hosts of user-configured plugin sources only; both deny loopback/link-local/unique-local IPs after DNS resolution (resolve-then-check on the connect path, or pin resolved addrs pre-connect) to kill the SSRF pivot.
2. `http_request`/`http_sse_start` gain a `class` argument from the frontend (cloud callers pass `Cloud`); `plugin_fetch_url` hardcodes `PluginFetch`; plugin runtime `http` calls pass `PluginHttp`.
3. Log every denial (redacted) for auditability.
4. CSP: replace bare `ws:`/`wss:` with the configured server origin injected at build/runtime — requires Tauri dynamic CSP; alternatively drop ws:/wss: and route multiplayer WS through a Rust command (larger change).

## Test design
- Rust unit tests for `egress_allowed`: cloud host pass/other-host fail, plugin source pass/fail, `http://127.0.0.1`/`169.254.169.254`/`[::1]` denied in plugin classes, userinfo-trick (`https://evil.com@good.com`) rejected by exact-host match.
- Integration: mock server on loopback; cloud-class fetch to it must succeed ONLY when it is the configured server_url (test-only override seam needed).
- Loop closure: `sed -n '97,100p' src-tauri/src/commands/http.rs` shows the policy call before `send()`.

## Blast radius (G5)
Callers of `http_request`: `src/services/http.ts` (all cloud), plugin runtime `http` surface, marketplaceStore (plugin bytes), snippetCatalogFetch/changelog (would need a `Vendor` class or bundling per R5). Frontend must pass the class — a missed caller fails closed (good) but breaks a feature (why this is gated).
