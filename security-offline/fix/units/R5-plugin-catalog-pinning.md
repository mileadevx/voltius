# R5 — plugin catalog pinning (AEGIS-0002, 0006) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Changes the marketplace publishing contract (`publish-plugins.yml` must emit
manifest hashes + the catalog must move from branch ref to tags) — a coordinated
repo/workflow change across two repositories, and >5 files client-side.

## Draft approach
1. Catalog URL: `raw.githubusercontent.com/voltiusApp/marketplace/releases/latest/download/plugins.json` (or `/refs/tags/<tag>/`), never `/main/`.
2. Catalog entries gain `"manifestSha256"`; `marketplaceStore` verifies the fetched `manifest.json` against it BEFORE the permission consent dialog renders (the dialog must display the verified manifest, not attacker text).
3. Keep existing `index.js`/`voltius.css` hash verification; extend `resolveVerifiedHash` to cover manifest.
4. Snippets catalog + changelog (AEGIS-0006): bundle both at build time from the repo; remote refresh becomes opt-in and tag-pinned. Offline default = cached/bundled copy.

## Test design
- Extend `tests/pluginBundleBuild.test.ts` / new `tests/catalogPinning.test.ts`: a mock source serving a manifest whose bytes differ from the pinned hash must abort install before any consent state is set; matching hash proceeds.
- Loop closure: `grep -n 'raw.githubusercontent' src/stores/marketplaceStore.ts` shows a `/releases/` or `/refs/tags/` URL; `sed -n '376,379p'` no longer says manifest is unpinned.

## Blast Radius (G5)
`publish-plugins.yml` (must compute+inject manifest hash), marketplace repo layout, `check-plugin-versions.mjs`, seeded-plugin update path (`src/plugins/updates.ts`), custom user sources (no hash available — decide: trust-on-first-use with visible diff on change, or require signed sources).
