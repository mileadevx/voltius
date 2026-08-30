# 02 — Data Flows (evidence-linked)

## 1. SSH session (core; Controlled Network)
User-configured host:port → in-process russh (`ssh/client.rs:542-620`) → PTY/xterm I/O in webview. Credentials resolve from keychain/vault; never on argv. Host keys pinned TOFU with change prompts. Jump chains connect through user hosts only. **No vendor relay for SSH itself.**

## 2. Vault / secrets (local)
Vault password (frontend) → Argon2id → HKDF `auth`/`enc` keys → `secrets.enc` (XChaCha20-Poly1305) at `$APP_DATA`; SSH private keys → OS keychain `key:<id>`. Export: `backup_export` AEAD-encrypts secrets+config (`commands/sync.rs:222-287`); `state_export_raw` returns the **decrypted** payload to the webview (`:360`). Cloud sync uploads the *encrypted* blob only (`src/services/sync.ts:409-500`).

## 3. Cloud account (opt-in; Controlled Network)
All calls via Rust `http_request` with `Bearer <jwt>` (auto-refresh on 401). Registration sends `email, account_id, derived auth_key, x25519 pubkey, wrapped_user_secrets, machine_fingerprint` (`src/services/account.ts:229-241`). SSE stream `/v1/sync/stream` (`sync.ts:815-1013`) reconnects forever at 5s intervals. Multiplayer terminal share: WebSocket to `/v1/terminal-sessions/{id}/ws?token=<jwt>` — terminal I/O E2E-encrypted client-side; server relays ciphertext (`multiplayerService.ts:450-529`). Local-account mode makes none of these calls.

## 4. Updater (vendor; default-on)
`GET https://updater.voltius.app/v1/{target}/{arch}/{current_version}` 5s after launch, every 4h, release builds only. Response: signed manifest; minisign-verified; binary auto-downloaded to memory for self-update installs; install on user click.

## 5. Plugin marketplace / snippet catalog / changelog (vendor-ish; on-demand)
GETs to `raw.githubusercontent.com` **branch** refs when the user opens Plugins settings / Community snippets / What's-New modal: `marketplaceStore.ts:67`, `snippetCatalogFetch.ts:5`, `changelog.ts:2`. Plugin bytes then via `plugin_fetch_url` from GitHub Releases; `index.js`/`voltius.css` sha256-verified against catalog; `manifest.json` **not** hash-pinned (`marketplaceStore.ts:376-379`).

## 6. Latent icon fetch (third party)
`@iconify/react` falls back to `https://api.iconify.design` for icons not registered locally. Three such icons (`simple-icons:github|x|kofi`) are used on About/What's-New (`AboutSection.tsx:10-13`, `WhatsNewModal.tsx:26-29`) while `icons.ts:45-63` registers only termius/kalilinux/nginx/prometheus under that prefix — contradicting the "no network requests ever made" comment at `icons.ts:1-4`. CSP explicitly whitelists the host (`tauri.conf.json:25`).

## 7. MCP bridge (opt-in local listener)
Enable → unix socket `~/.config/voltius/mcp/mcp.sock` (0o600) / Windows named pipe. `tools/list`/`tools/call` bridge to webview host API created with `ALL_PERMISSIONS` (`src/mcp/hostApi.ts:5-11`): run_command into open sessions, send_keys, key/file ops. Authentication = filesystem permissions only.

## 8. Port forwarding / SOCKS (user-directed listeners)
Local forwards bind 127.0.0.1 (or user `bind_host`) and tunnel via SSH; SOCKS5 listener without auth (`port_forward/socks.rs:12-41`). Remote forwards dial user-specified targets.

## 9. Diagnostics (local only)
`create_bug_report` zips redacted logs + system.json locally; no upload path exists in the crate (`crates/voltius-diagnostics`) — verified.

## 10. Deep links
`voltius://` + `https://voltius.app/open#fragment` → strict codec (`deepLinkUrl.ts:245-271`); risky routes (join/invite/snippet-install/plugin-install) require an explicit confirm sheet; no auto-connect, no URL logging.
