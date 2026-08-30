# 07 — Dynamic Tests

**Status: BLOCKED — not executed.** AEGIS §2.1 forbids executing repo-controlled code on the analyst host outside a disposable VM with instrumentation; this environment (analyst's own macOS host, no disposable VM automation, no packet-capture harness) cannot satisfy that. No application, installer, build script, or lifecycle script was run during this audit (`pnpm install`, `cargo build`, etc. all avoided; git/read/grep only).

## Required protocol for the maintainer (or a future session with a VM)

Environment: disposable macOS/Windows/Linux VMs (per target platform), network namespace with **default deny + sinkhole DNS**, synthetic vault data and canary secrets (`CANARY-jwt`, fake PEM), process/file/socket telemetry, packet capture.

Minimum matrix:

1. **Idle baseline, local account, network denied** — launch, 10 min idle, error paths, shutdown. Expect (current code): one blocked attempt to `updater.voltius.app` ~5s post-launch (E-01). Any *other* packet = unexpected → investigate (E-13 icon fallback should NOT fire unless About/What's-New rendered).
2. **What's New modal with network sinkholed** — confirm `api.iconify.design` request fires (AEGIS-0005) and app degrades gracefully.
3. **Server-mode account** — confirm egress only to `{server_url}`: auth, sync, SSE reconnect cadence (5s fixed — AEGIS-0011), no fallback hosts.
4. **MCP enabled** — from a second same-user process, connect to socket, call `tools/list`, attempt `run_command` — document the unauthenticated success (AEGIS-0007).
5. **Plugin install** from a test source — verify hash-pin enforcement, consent dialog, and that a crafted manifest with `../` id / traversal in `plugin_storage_set` behaves (AEGIS-0019).
6. **Offline compliance (post-transformation)** — kernel-level deny: zero DNS/TCP beyond user-initiated SSH targets; all retained features usable; removed features fail with bounded local errors.
7. Import/export/backup/restore/uninstall diff; updater with hostile mock server (wrong signature must fail closed).

Record commands, config, captures, expected vs observed here once run.
