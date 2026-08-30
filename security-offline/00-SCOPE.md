# 00 — Scope, Feasibility, and Protection Plan

## Target

| Field | Value |
|---|---|
| Application | Voltius — open-source SSH/SFTP client (Tauri v2: Rust backend, React/TS webview frontend) |
| Source | Local working copy `/Users/srv/Documents/Projects/voltius` (origin: `https://github.com/mileadev/voltius`) |
| Revision | `1e4c29c830f68381ac7557d183fc42b0599b1fe0` (= v0.30.0 release commit) |
| Working tree | Clean at audit start; no submodules; `.git/hooks` sample-only; `.githooks/pre-push` (rustfmt gate) inspected and benign |
| Platforms declared | Windows (NSIS/MSI), macOS (app/dmg, ad-hoc signed), Linux (deb/rpm/AppImage/AUR/scoop/homebrew), Android (APK; debug keystore in-tree, release keystore in CI secrets) |
| Audit date | 2026-08-30 |

## Assumed mission (inferred, maintainer confirmation pending)

Required core capabilities (Gate 0 input — **inferred from code/README, not confirmed by owner**):

1. SSH/SFTP/FTP/serial/local-shell sessions to **user-configured** hosts (incl. jump chains, port forwarding, SOCKS).
2. Local-first vault: connections, identities, SSH keys, snippets — encrypted at rest, OS-keychain-backed.
3. Plugin runtime (JS plugins incl. bundled Docker/Proxmox/gist-sync).
4. *Product-facing (mainline, not offline edition):* optional cloud account — E2E-encrypted settings/team sync, multiplayer terminal sharing, plugin marketplace, billing.

Explicitly out of scope of my authorization: publishing, pushing, releasing, contacting third parties, real credentials, production endpoints, destructive data migration.

## Offline profile decision

- SSH/SFTP/terminal is networking **by definition** → **Controlled Network** profile for user-directed sessions (destinations derive exclusively from user configuration — verified).
- Vendor/project-originated traffic exists today (updater, marketplace/snippet/changelog catalogs, Iconify fallback) → these violate **Strict Offline** for a local-mode build and are the core transformation targets.
- Cloud account/sync/teams/multiplayer/billing: indispensable to the *mainline product's* purpose, not to an *offline edition's* purpose → disposition is a maintainer product decision (see `08-CAPABILITY-DISPOSITION.csv`).

## Threat model summary

Assets: SSH credentials/private keys, vault contents, session I/O, JWTs, host inventory metadata.
Adversaries: malicious/compromised third-party plugin; compromised marketplace repo; compromised CI action; hostile SSH server; same-user local malware; hostile network (cloud API in transit); malicious import file / deep link.
Impact criteria: credential theft, session hijack, arbitrary code exec, silent exfiltration, supply-chain implant in signed releases.

## Acceptance gates

Per AEGIS §5. Notable gate framing for this app: "strict offline" applies to **local-mode idle/use** (no vendor traffic), while user-initiated SSH/cloud traffic is judged under Controlled Network (disclosed, allowlisted-by-user, no vendor fallback).

## Phase ledger

| Phase | Status |
|---|---|
| 0 Scope | DONE (this file) |
| 1 Provenance/intake | DONE — no repo-provided code executed; hooks/manifests inspected read-only |
| 2 Architecture/surface | DONE (01–05) |
| 3 Threat model | DONE (06) |
| 4 Static analysis | DONE — manual + pattern sweeps; key claims re-verified by direct read |
| 5 Dependency/supply chain | DONE (static; advisory DBs NOT queried — no network) |
| 6 Dynamic analysis | **BLOCKED** (see 07) |
| 7 Findings triage | DONE (10) |
| 8 Disposition/plan | PROPOSED — maintainer decisions pending (08, 09) |
| 9–10 Implement/validate | NOT STARTED (gated on 8) |
| 11 Decision | INCONCLUSIVE for certification (14) |
