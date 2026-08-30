# R9 — fs command scoping (AEGIS-0009) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Arbitrary-path local editing may be an intended editor feature (the SFTP/local
editor edits any user-picked file). Scoping could break real workflows; the
right boundary is a product decision (and any gating must not be bypassable by
the same webview that renders the dialog).

## Draft approach (options, ascending strictness)
1. **Dialog-gated unscoped ops**: keep `fs_read_file`/`fs_write_file` unrestricted for the editor flow (paths originate from `dialog:allow-open`/`save` picks), but move them behind a dedicated command name (`fs_editor_read/write`) and route ALL other consumers (snippets, plugins) to canonicalized home-scoped variants. Adds a `path.provenance` enum argument cross-checked server-side against recently-picked paths.
2. **Capability scoping in depth**: introduce a Tauri `fs` plugin-style scope config; plugin runtime loses access to unscoped commands entirely (plugins get `fs_read_text_home` only — already the case in `runtime.ts:1737-1752`).
3. **Full canonicalize+prefix check** on every fs command with an explicit user-visible escape hatch.

## Test design
- Rust: traversal/rename-escape tests mirroring R2's (symlink-aware canonicalize: `foo -> /etc` must fail home-prefix check).
- TS: plugin API attempts `fs.editorRead` → rejected at the bridge.
- Loop closure: `sed -n '326,364p' src-tauri/src/commands/fs.rs` — validation visible on every command.

## Blast Radius (G5)
Editor open/save flows, snippet file pickers, import/export, plugin fs surface — high; this is precisely why it is human-gated.
