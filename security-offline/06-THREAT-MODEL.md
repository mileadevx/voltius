# 06 — Threat Model

Assets (ranked): SSH private keys & vault contents (keychain + `secrets.enc`); live session I/O; JWT/refresh tokens; host inventory metadata (connections.json); signing keys live only in CI (updater minisign key, Android release keystore, repo GPG key).

Trust boundaries: webview(+plugins) → Rust IPC → host OS / network; user SSH hosts; cloud instance; vendor endpoints (updater/catalogs/Iconify); same-user local processes → listeners.

## Abuse cases (STRIDE-mapped, concrete)

| # | Abuse case | Path | Existing controls | Gap → finding |
|---|---|---|---|---|
| T1 | **Malicious marketplace plugin** | marketplace repo push (branch ref!) or user-added source → plugin installs with consent dialog showing *attacker-written* permissions → in-process JS → raw `invoke`: `fs_read_file` any path, `keychain_get jwt`, `state_export_raw` (whole decrypted vault), `http_request` exfil | sha256 pin of index.js/css; consent dialogs; host-module allowlist | manifest unpinned; no sandbox; unscoped fs/keychain commands — **AEGIS-0002/0001/0009** |
| T2 | **Compromised CI action** | mutable action tag (`dtolnay/rust-toolchain@master` in signing job) or `rclone.org/install.sh \| sudo bash` in the GPG-key job → signed malicious release → auto-updater delivers it to every desktop within 4h | minisign pinned in-app; GPG gpgcheck=1 on repos | zero SHA-pinned actions; curl\|bash as root in privileged jobs — **AEGIS-0003** |
| T3 | **Same-user malware** | connect to MCP socket (if user enabled) → `run_command` into SSH sessions, `key_create`/`identity_create`, file ops; or use no-auth SOCKS listener as relay | opt-in MCP; socket 0o600; loopback defaults | no auth/approval on MCP bridge — **AEGIS-0007**; SOCKS no-auth — AEGIS-0018 |
| T4 | **Hostile SSH server** | server-controlled banners/kex/packets parsed in-process (russh; 3des-cbc legacy feature compiled in) | russh maintained; host-key pinning; TOFU prompts | parser is server-facing in-process — monitor; feature-gate legacy ciphers |
| T5 | **Hostile network vs cloud API** | TLS interception/replay of api traffic; JWT theft | rustls, E2E-encrypted vault blobs, refresh rotation | JWT placed in portal URL → browser history/referrer leakage — **AEGIS-0008** |
| T6 | **Privacy: silent vendor telemetry** | updater 4h beacons; What's-New → api.iconify.design; catalogs on tab open | no analytics SDK at all (NOT OBSERVED — verified); most flows user-triggered | default-on updater + latent icon fallback contradict offline expectations — **AEGIS-0004/0005/0006**; machine_fingerprint at registration — AEGIS-0010 |
| T7 | **Malicious import file / deep link** | Termius/MobaXTerm import parsers; voltius:// links | strict codec, confirm sheets, no auto-connect, length caps, ids validated | import parsers worth fuzz tests; deep links well-mitigated — AEGIS-0012 |
| T8 | **XSS/compromised webview content** | remote snippets/plugins rendered in UI | strict CSP (self + blob script only), no remote scripts | CSP allows ws:* + iconify + raw.githubusercontent connect-src — widens exfil (AEGIS-0015); blob: scripts required by plugin design |
| T9 | **Resource exhaustion** | SSE infinite 5s reconnect; decompression via tar; unbounded streams | 30s HTTP cap; max_bytes on reads; log caps | fixed-interval reconnect; tar no bomb guards — AEGIS-0011/0012 |
| T10 | **Stolen disk / backup** | secrets.enc + keychain theft | Argon2id m=128MiB t=3, XChaCha20-Poly1305, 0o600, atomic writes | solid; no action |

## Positive controls verified (keep and advertise)

No analytics/telemetry/crash-upload SDKs (searched: sentry, posthog, amplitude, mixpanel, segment, plausible, umami, telemetry, crash — only false positives); E2E encryption of sync/team/multiplayer payloads; log redaction at sink; deep links never logged; single strict deep-link codec with consent classes; remote shell quoting via `shell_quote`; Cargo.lock 100% checksummed, zero git deps; toolchain pinned 1.96.0; no `pull_request_target`; release secrets only in GitHub secrets; gpgcheck=1 on apt/yum.
