# REMEDIATION.md — ordered units from the frozen register

Classification per §16.3. Units R1–R3 are auto-eligible and file-disjoint → **Round 1** (single round). R4–R8 are human-gated: squads draft plan/patch/test into `units/` and they are **never applied**. Remaining entries carry recommendations or stay open with reasons (see HANDOFF).

## R1 — icons-offline (AEGIS-0005) — AUTO, Round 1
Scope: `src/utils/icons.ts`, `src/components/settings/sections/AboutSection.tsx`, `src/components/changelog/WhatsNewModal.tsx`, `src-tauri/tauri.conf.json`, + new/edited test.
Constraint: no new dependencies; no hand-inlined brand SVG paths (hallucination risk) — use icons provably local (lucide auto-subset via `vite-plugin-lucide-subset`, or existing `custom:github`). Remove `https://api.iconify.design` from CSP. Correct the `icons.ts:1-4` comment if it becomes inaccurate.

## R2 — plugin-storage-validation (AEGIS-0019) — AUTO, Round 1
Scope: `src-tauri/src/commands/plugin_storage.rs`, possibly `src-tauri/src/commands/plugins.rs` (expose `validate_id`), + test.
Constraint: reuse `validate_id` (repo DRY rule) — do not duplicate logic. Match existing test conventions (check `src-tauri/tests/`).

## R3 — sse-backoff (AEGIS-0011) — AUTO, Round 1
Scope: `src/services/sync.ts`, + new test file.
Constraint: exponential backoff with jitter and cap, reset on successful connect; deterministic/testable (injectable delay fn or pure helper); abort must still interrupt promptly; keep house style.

## R4 — http-egress-policy (AEGIS-0001, 0015) — HUMAN-GATED draft
Central egress policy for http_request/http_sse_start/plugin_fetch_url + CSP ws/wss restriction. Network/auth-adjacent; wrong allowlist breaks self-hosted instances.

## R5 — plugin-catalog-pinning (AEGIS-0002, 0006) — HUMAN-GATED draft
Tag-pinned catalog + manifest hash pinning; requires coordinated marketplace publishing workflow change.

## R6 — mcp-auth (AEGIS-0007) — HUMAN-GATED draft
Per-connection token/approval, least-privilege tool set.

## R7 — portal-token (AEGIS-0008) — HUMAN-GATED draft
One-time portal token (server-coordinated) replacing JWT-in-URL.

## R8 — updater-consent (AEGIS-0004) — HUMAN-GATED draft
Default-off or first-run consent for background auto-update checks.

## R9 — fs-scope (AEGIS-0009) — HUMAN-GATED draft
Scoping/gating unscoped fs_* commands; arbitrary-path editing may be an intended feature.

## Recommendations (never-touched class — not patched)
AEGIS-0003 (SHA-pin actions; pin rclone/cargo-llvm-cov), 0014 (release-keystore CI guard), 0016 (Dockerfile pinning). Open with rationale: 0010 (server decision), 0012 (needs maintainer risk call on transfer hardening), 0013 (documentation note), 0018 (UX decision). No action: 0017.
