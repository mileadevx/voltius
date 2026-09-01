# Offline Edition — cloud/sync removal record

**Branch:** `offline/20260830` (cut from `audit-fix/20260830` @ `1554ea81`, which carries the audit + three remediation fixes)
**Ordered by:** repository owner, 2026-08-31 — "remove ALL cloud/sync features from code and frontend as well. rebuild and repush remotely. finalize."
**Gates at commit time:** `tsc --noEmit` 0 errors · vitest 353 files / 2558 tests passing · `cargo test --lib` 330 passed / 0 failed / 1 ignored · `cargo fmt --check` clean · full `pnpm tauri build` bundle produced (ad-hoc signed, arm64, minos 11.0).

## Removed end to end

- **Cloud accounts/auth**: register/login/challenge/JWT/refresh, email verification, handle claiming, machine fingerprint (frontend + `get_machine_fingerprint` Rust command), saved-account switcher, cloud auth modal, trial/subscription UI, billing portal (`app.voltius.app` JWT-in-URL flow gone with it — AEGIS-0008 closed by removal).
- **Settings sync + SSE**: sync blob upload/download, realtime SSE stream + its backoff loop (supersedes AEGIS-0011's fix — the whole subsystem is gone), sync prefs/toggles/quick-toggles UI, login-sync gating, per-key sync buttons, plugin `appSync`/`onRemoteChange` plugin-API surfaces.
- **Teams**: team store/services/vault sync/members/roles/invitations/permissions UI (MembersPage, RolesSection, VaultsSection, seats, invites), team audit reporter.
- **Multiplayer terminal sharing**: session relay WS, ShareMenu, MultiplayerBar/TerminalView, join codes, cross-device session kill, live-session publisher, presence.
- **Updater**: tauri-plugin-updater (dep, init, background 4h loop, updater commands/UI/prefs, capability file, endpoint + minisign pubkey in tauri.conf.json, createUpdaterArtifacts) — AEGIS-0004 closed by removal.
- **Remote content**: marketplace remote catalog/sources/plugin downloads (`plugin_fetch_url` Rust command removed; seeded plugins only — 5, gist-sync dropped with its sync-to-gist feature), community snippet browser, remote changelog (bundled from the repo at build), `api.iconify.design` + `raw.githubusercontent.com` + `ws:`/`wss:` dropped from CSP.
- **Deep links**: join/invite/verified/billing/snippet-install/plugin-install routes removed; `settings`/`notification` navigation kept; confirm-modal machinery removed with them.
- Mobile cloud surfaces (MobileAccountPage, remote sessions, members screen, email banners) removed.

## Kept (local by design)

SSH/SFTP/FTP/serial/local PTY, port forwarding + SOCKS, vault (Argon2id + XChaCha20, OS keychain), local audit log + export, Termius/MobaXTerm importers, encrypted backup export/import, plugins (5 seeded, in-process runtime minus cloud domains), MCP bridge (opt-in, now writing audit rows locally), themes, snippets (own vault only), Docker registry update check (user infra, default off).

## Compile-out shims (documented debt)

Vault-scoping plumbing woven through the entity stores could not be excised line-by-line in one pass, so these remain as typed empty-state/no-op modules (`isTeamVaultId` semantics: legacy `team:` ids resolve to "not found", nothing syncs anywhere): `stores/teamStore`, `stores/teamVaultStateStore`, `stores/connectionPresenceStore`, `services/teamObjectPersistence` (+`scheduleSync` no-op), `services/teamVaultSecrets`, `services/teamVaultPermissions`, `services/publicKeyStore` (derivation now local-only). Full line-level excision is follow-up work; behaviorally no cloud path exists.

## Test changes

~60 cloud-feature test files/cases deleted (team vaults, SSE, multiplayer, marketplace remote, mcp surface drift); suites re-green at 2558 tests. Rust seeded-plugin tests updated 6→5 plugins. `tests/mcp_shim.rs` not runnable headless (spawns the GUI binary — hangs in this environment; environmental, not a regression).

## Binary proof

See commit message: `strings` over the release binary shows no `api.voltius.app`, `updater.voltius.app`, `raw.githubusercontent.com`, or `api.iconify.design` (webview JS is compressed in the bundle; CSP string checked in tauri.conf.json and frontend greps are empty).
