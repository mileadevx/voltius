# 09 — Offline Transformation & Hardening Plan

Status: **PROPOSED — not implemented.** Gate 8 requires maintainer sign-off on capability dispositions (the cloud/account/billing rows are product decisions, not engineering ones). Slices are ordered so every step is independently shippable and reversible on mainline; an explicit `offline` build flavor (item 7) is where strict-profile removals live.

## Slice 1 — Make local mode network-silent (small, high value)
1. Register `simple-icons:github|x|kofi` locally in `icons.ts` (reuse `custom:github` SVG); remove `https://api.iconify.design` from CSP; add unit test: every icon name referenced in the codebase resolves to a preloaded prefix (F-5).
2. Bundle `CHANGELOG.md` + community snippet catalog at build; make remote refresh opt-in and tag-pinned (F-6).
3. Updater: change default to consent-on-first-run (or off); keep manual signed check (F-4).
   *Acceptance:* fresh local-account launch + 10 min idle + all settings tabs under `deny-all` network = zero connections (dynamic protocol §07 item 1).

## Slice 2 — Close the plugin exfil chain
1. `plugin_fetch_url` + plugin-scoped `http`: host allowlist (user-added sources + `{server_url}`), deny loopback/link-local (F-1).
2. Hash-pin `manifest.json` in the catalog and verify before the consent dialog renders (F-2).
3. Pin first-party catalog fetch to release tags, not `main` (F-2/F-6).
4. Backend `validate_id` in `plugin_storage_*` (F-19); scope `fs_*` commands (F-9).
   *Acceptance:* malicious-catalog test (mock server serving altered manifest) fails closed; traversal invoke rejected.

## Slice 3 — CI trust hardening (independent of app code)
SHA-pin all actions; replace `rclone.org/install.sh | sudo bash` with version+checksum install; pin cargo-llvm-cov; fix `Dockerfile.android` pnpm drift + `tauri-headless` toolchain float; CI guard that release Android signing never references the debug keystore (F-3/F-14/F-16).

## Slice 4 — Credential & session hygiene
Portal one-time token instead of JWT-in-URL (F-8); MCP per-connection approval + reduced tool set (F-7); SSE exponential backoff with jitter/cap (F-11); non-loopback bind consent for pf/SOCKS (F-18); tar extraction hardening (F-12).

## Slice 5 — `offline` build flavor (the strict edition)
Cargo/tauri feature `offline`: removes updater endpoint + background loop, marketplace remote sources (seeded local plugins only), snippet/changelog remote fetch, gist-sync plugin, deep-link https route retained (local handling only). Cloud code paths compile out; `server_url` UI hidden. Produces a binary whose egress = user-initiated SSH/SFTP/FTP/serial/registry-check destinations only.

## Slice 6 — Validation (per AEGIS §Phase 10)
Clean-room build from fresh checkout with lockfiles enforced; dynamic matrix in `07-DYNAMIC-TESTS.md` under kernel-level deny; regression tests per fixed finding; SBOM (`cargo cyclonedx`/`syft` offline) + `checksums.sha256`; reference searches proving removed endpoints absent from the offline artifact (`strings` + grep of built binary); rollback rehearsal (git revert of each slice).

## Explicitly NOT proposed
Removing E2E crypto, keychain storage, import/export, backup/restore, accessibility, or i18n — nothing in the offline goal requires touching them, and correctness/portability outranks line-count (§7).
