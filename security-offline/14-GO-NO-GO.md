# 14 — Go / No-Go

## Decision: **INCONCLUSIVE** (for offline/security certification — evidence incomplete, not a fail signal)

**Declared profile under assessment:** Controlled Network (SSH/terminal core) with Strict Offline required for local-account mode.
**Revision:** `1e4c29c830f68381ac7557d183fc42b0599b1fe0` (Voltius 0.30.0), clean tree.
**Platforms statically reviewed:** all (Windows/macOS/Linux/Android sources); **tested dynamically: none**.

## Why INCONCLUSIVE (exactly what is missing)

1. **Dynamic analysis not run** — AEGIS §2.1 forbids executing the app on the analyst host without a disposable instrumented VM; none available here. All egress/reachability findings are static-code CONFIRMED, but idle-baseline behavior, updater cadence in the wild, MCP socket behavior, and offline failure modes are unverified at runtime.
2. **Advisory/vulnerability databases not queried** (no network authorized; no local advisory DB) — dependency CVE status is NOT TESTED.
3. **macOS shipped entitlements and MSIX manifest not determinable from repo** (build-time defaults).
4. **No transformation implemented** — Gate 8 dispositions for cloud/account/billing/marketplace are maintainer product decisions; certification of a transformed build is therefore not yet meaningful.

## What CAN be said (static, evidence-linked)

- **No malicious, covert, or telemetry behavior found in first-party code** after an extensive sweep (AEGIS-0017: NOT OBSERVED — bug reports stay local, no analytics SDKs, no dead drops, no SSH vendor relay).
- **No unresolved malicious-befinding blocks mainline use**; the HIGH findings (plugin exfil chain F-1/F-2, CI pinning F-3) are hardening priorities, not observed exploits.
- **Local-account mode is one small slice away from network-silent**: the only default-on vendor contact is the updater (plus latent icon/catalog fetches on specific UI surfaces). SSH destinations are exclusively user-configured.
- Crypto/keychain/log-redaction/host-pinning posture is genuinely good (see 06 "Positive controls").

## Mandatory conditions before any PASS

1. Dynamic matrix in `07-DYNAMIC-TESTS.md` executed on disposable VMs with deny-all networking.
2. Slices 1–4 of `09-OFFLINE-TRANSFORMATION-PLAN.md` landed (or risk-accepted in writing), with regression tests.
3. CI SHA pinning done (F-3).
4. Maintainer decision on the offline build flavor (Slice 5) and cloud-capability dispositions.
5. Advisory scan against current DBs; SBOM generated.

## Interim operating guidance (truthful defaults)

- Local account + updater toggle OFF + plugins from first-party catalog only ⇒ smallest exposure today.
- Enabling MCP grants full session control to any same-user process — treat the host as trusted when enabled.
- Third-party plugins run with full app capability regardless of their manifest prompts (F-2) — install only plugins you'd trust with your SSH keys.

## Artifacts

`security-offline/{00-SCOPE,01-ARCHITECTURE,02-DATA-FLOWS}.md`, `03-ATTACK-SURFACE.csv`, `04-EGRESS-MATRIX.csv`, `05-PERMISSIONS-MATRIX.csv`, `06-THREAT-MODEL.md`, `07-DYNAMIC-TESTS.md` (BLOCKED protocol), `08-CAPABILITY-DISPOSITION.csv`, `09-OFFLINE-TRANSFORMATION-PLAN.md`, `10-FINDINGS.md/.json` (19 findings: 3 HIGH, 6 MEDIUM, 9 LOW, 1 INFO), `14-GO-NO-GO.md`, `checksums.sha256`. Not produced (no transformation executed): `11-SECURITY-CHANGES.md`, `12-VALIDATION.md`, `REMOVALS.json`, `sbom.cdx.json`, `provenance.json`, `network-policy/`, `tests/`, `evidence/`.

---

## Addendum (2026-08-30, later) — remediation phase executed

The "no transformation implemented" limitation above was partially lifted the same day on branch **`audit-fix/20260830`** (unmerged): 3 auto-eligible findings fixed with red/green proof and loop closure (AEGIS-0005 `c568167d`, AEGIS-0019 `32d3e218`, AEGIS-0011 `753bf270`); 8 human-gated entries have drafted plans in `fix/units/`; CI/build recommendations and open items recorded. Full record: `fix/{RUN,BASELINE,PLAN,register.json,REMEDIATION,FIXLOG,HANDOFF}` + `fix/gates/`. The certification decision remains **INCONCLUSIVE** — dynamic testing and the human-gated dispositions are still outstanding.
