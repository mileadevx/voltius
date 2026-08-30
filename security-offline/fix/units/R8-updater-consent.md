# R8 — updater default consent (AEGIS-0004) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Product behavior change (update adoption tradeoff) — flagged as a maintainer
decision in the audit disposition (08-CAPABILITY-DISPOSITION.csv).

## Draft approach
1. Three-state pref replacing the boolean: `auto | ask | off`, default `ask`. First release launch with `updater.json` absent → in-app prompt: "Check for updates automatically? [Yes / Ask me / No]" persisted before any network I/O. `updater_auto_enabled()` maps `ask`→false for the background loop; the manual "Check for updates" button always works (signed, minisign-pinned).
2. `lib.rs:522-542` loop unchanged (already gated on the pref).
3. Keep the 4h cadence for opted-in `auto`; `ask` shows a badge when an update exists after a manual check.

## Test design
- Rust: `updater_get_auto`/`updater_set_auto` roundtrip for the tri-state; default read = `ask`.
- Loop closure: `sed -n '494,502p' src-tauri/src/commands/sync.rs` — no `unwrap_or(true)` enabling silently.

## Blast Radius (G5)
Settings UI (AboutSection toggle → segmented control), i18n strings, `updaterPrefStore`. The offline build flavor (09-plan Slice 5) would compile the endpoint out entirely — separate decision.
