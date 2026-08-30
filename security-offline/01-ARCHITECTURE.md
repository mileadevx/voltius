# 01 — Architecture

## Process model

Single desktop/mobile process tree:

- **Voltius main process** (Rust, `src-tauri/`): Tauri v2 host. Owns all privileged operations — russh SSH client (in-process, no OpenSSH binary), PTY sessions, SFTP/FTP/serial, port-forward listeners, vault encryption, OS keychain access, reqwest HTTP client, Tauri updater plugin, MCP server (opt-in), plugin file storage.
- **Webview** (system WebView: WKWebView/WebView2/WebKitGTK): React app (`src/`). All UI, cloud API client logic, and **plugin JS execution happen here** (plugins are `import()`ed from `blob:` URLs in-process — no worker, no sandbox).
- **Child processes**: user shells via PTY; `tar`, `docker`, `wsl.exe`, `sh`, `powershell` looked up on PATH; self re-exec for Linux graphics workarounds. No persistence mechanisms (no launch agents/services/startup entries).

## Trust boundaries

1. **Webview ↔ Rust IPC** (~200 `#[tauri::command]`s, `src-tauri/src/lib.rs:555-792`). The webview is trusted first-party code **but also hosts third-party plugin JS**, which can call raw `invoke` like any webview code. This is the app's central trust-model tension (findings 0001/0002/0009).
2. **Voltius ↔ user SSH hosts** — user-configured only; host-key TOFU pinning (`ssh/client.rs:155-211`, `known_hosts.rs`).
3. **Voltius ↔ cloud instance** (`{server_url}`, default `https://api.voltius.app`, self-hostable) — all via Rust `http_request`/`http_sse_start` (`commands/http.rs`); JWT in keychain; vault blobs E2E-encrypted client-side before upload.
4. **Voltius ↔ vendor infrastructure** — updater (`updater.voltius.app`), marketplace/snippet/changelog catalogs (`raw.githubusercontent.com`, branch ref), Iconify API (latent, CSP-whitelisted).
5. **Local same-user processes ↔ Voltius listeners** — MCP unix socket/named pipe (opt-in, 0o700/0o600); port-forward/SOCKS listeners (loopback default, `bind_host` configurable); no auth on either.

## Data stores

- OS keychain (per-platform backends): `jwt`, `refresh_token`, `account_id`, `master_password`, `server_url`, SSH private keys (`key:<id>`), plugin secrets (`plugin:<id>:*`).
- `$APP_DATA/secrets.enc` — XChaCha20-Poly1305, Argon2id(m=128MiB,t=3,p=4)+HKDF keys derived in frontend (`crates/voltius-crypto/src/lib.rs:13-47`); atomic staged writes, 0o600.
- `$CONFIG/voltius/` — entity metadata JSONs (connections/identities/ssh_keys: metadata only, no secrets), `plugins/<id>/` JS bundles, `plugin-data/*.json`, `updater.json`, `mcp/` socket dir.
- Logs: size-capped, every line passes regex redaction (`voltius-diagnostics/redact.rs`) for bearer tokens/PEM/secret-shaped pairs.

## Plugin system

JS ES-module bundles (`manifest.json` + hash-pinned `index.js` [+ `voltius.css`]) executed in-webview via blob import (`src/plugins/importPluginModule.ts:48-62`). Scoped `PluginAPI` with manifest-declared permissions; gated permissions trigger install-consent dialogs. **No code signatures, no process/isolate sandbox.** Distribution: first-party catalog on `raw.githubusercontent.com` (branch ref) + user-added sources; bytes from GitHub Releases; `plugin_fetch_url` fetches without host restriction.

## Update path

Tauri updater, minisign pubkey pinned in `tauri.conf.json:96`, endpoint `updater.voltius.app` (`:98`). Release builds auto-check 5s after launch then every 4h when `updater.json` doesn't disable it (default ON, `commands/sync.rs:494-502`; loop at `lib.rs:522-542`); self-update-capable installs auto-download to memory; install/restart only on explicit user action (`lib.rs:300-320`).
