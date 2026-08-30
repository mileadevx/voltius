# HANDOFF — audit-fix/20260830 (unmerged; merging is the maintainer's decision)

## What landed

Three auto-eligible fixes, one commit each, each reverting cleanly on its own:

1. `c568167d` **fix(about): keep every icon local, drop api.iconify.design from CSP** [AEGIS-0005] — closes the only default-reachable third-party runtime fetch outside the updater. What's-New/About now use bundled lucide glyphs (`lucide:github/twitter/coffee`); CSP no longer permits `api.iconify.design`; new invariant test `tests/iconLocality.test.ts` fails if any referenced icon is not locally registered.
2. `32d3e218` **fix(plugins): validate ids in plugin_storage_* commands** [AEGIS-0019] — kills the `plugin-data/` path traversal via direct invoke by reusing `validate_id`.
3. `753bf270` **fix(sync): exponential backoff for SSE reconnects** [AEGIS-0011] — 5s→60s jittered doubling, stability reset, abort-aware sleep.

## What needs a human, and why (drafts in `fix/units/`, never applied)

- **R4 http egress policy** (AEGIS-0001+0015, HIGH): default-deny allowlist around `http_request`/`plugin_fetch_url` — authn-adjacent; wrong list bricks self-hosted instances. This is the top open risk: any plugin can still fetch any URL.
- **R5 plugin catalog pinning** (AEGIS-0002+0006, HIGH): manifest hash-pinning + tag-pinned catalog — requires coordinated marketplace publishing changes across two repos.
- **R6 MCP auth** (AEGIS-0007): trust-model decision (same-user socket currently = full permissions).
- **R7 portal one-time token** (AEGIS-0008): needs a server-side endpoint to stop the JWT-in-URL.
- **R8 updater consent default** (AEGIS-0004): product tradeoff (auto-check is still default-ON).
- **R9 fs scoping** (AEGIS-0009): arbitrary-path editing may be an intended feature; boundary is a product call.

## Recommendations (never-touched class — CI/build config)

SHA-pin all GitHub Actions (worst: `dtolnay/rust-toolchain@master` inside the signing job, `release.yml:171,270`); replace `rclone.org/install.sh | sudo bash` (`publish-repo.yml:34`) and the unpinned cargo-llvm-cov (`ci.yml:119`) with version+checksum installs; CI guard that Android release signing never references the debug keystore; pin the dev Dockerfiles (pnpm 10.33↔11.5.2 drift, floating toolchain in `tauri-headless`).

## Open with rationale

0010 machine_fingerprint (server decision) · 0012 tar/PATH hardening (transfer-path risk call) · 0013 secrets-over-IPC (accepted Tauri trust boundary — documentation only: treat the webview+plugins as one trust domain; anything that lowers that bar needs this revisited) · 0018 SOCKS/bind UX. 0017 (no telemetry) needs nothing.

## Verify everything with a shell, no model

```bash
git log --oneline 1e4c29c8..HEAD          # 4 commits: audit record + 3 fixes
git revert <sha>                          # each commit reverts independently
pnpm exec vitest run                      # 3885 tests; only pluginCatalogPublish known-red (pre-existing)
pnpm exec tsc --noEmit                    # clean
cd src-tauri && cargo test --lib          # 4 known-red (pre-existing: 3 seeded-plugin, 1-2 flaky port)
# closure proofs:
grep -rn "api.iconify.design" src-tauri/tauri.conf.json   # empty
grep -rn "simple-icons:\(github\|x\|kofi\)" src/          # empty
grep -n "validate_id" src-tauri/src/commands/plugin_storage.rs
grep -n "setTimeout(r, 5_000)" src/services/sync.ts        # empty
# still-open findings honestly still reproduce:
sed -n '97,100p' src-tauri/src/commands/http.rs            # scheme check only (AEGIS-0001 open)
sed -n '4,9p' src/utils/billing.ts                          # JWT in URL (AEGIS-0008 open)
sed -n '494,502p' src-tauri/src/commands/sync.rs           # default-on updater (AEGIS-0004 open)
```

## How to continue

1. Review the six drafts in `fix/units/` and pick dispositions; R4 and R5 carry the remaining HIGH risk.
2. Dynamic validation per `security-offline/07-DYNAMIC-TESTS.md` (disposable VM, deny-all network) before treating the offline posture as certified.
3. When the agent pool resets, remaining roles can be re-run as true swarms; the G1 plans and gates in `fix/` are the interface.
