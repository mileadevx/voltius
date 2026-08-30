# R6 — MCP bridge authentication (AEGIS-0007) — HUMAN-GATED DRAFT, NEVER APPLIED

## Why gated
Authn path + UX/protocol change for MCP clients; the trust model (same-user =
trusted) is a documented design decision that only the maintainer can revisit.

## Draft approach (pick one, in order of preference)
1. **Per-connection token**: on `mcp_set_enabled(true)`, generate a random 32-byte token, store in keychain, print/require it in the socket dir as a 0600 sidecar file (`mcp/token`) that clients must present in the MCP `initialize` params; bridge rejects otherwise. Revocable by disable/rotate.
2. **First-connection approval dialog**: desktop notification/modal "A process is connecting to Voltius MCP — allow?" with PID/proc name shown; approval remembered per executable path.
3. **Least-privilege default**: replace `ALL_PERMISSIONS` (`src/mcp/hostApi.ts:5-11`) with a config-declared tool subset (default: read-only terminal + run_command requiring per-call confirmation).

## Test design
- Rust: transport test — connect to socket, call `tools/list` without token → error; with token → succeeds.
- TS: `hostApi` constructed with configured subset, not ALL_PERMISSIONS.
- Loop closure: `sed -n '1,12p' src/mcp/hostApi.ts` shows token check / subset.

## Blast Radius (G5)
Every MCP client config (`docs` for Claude/other connectors must document the token), `consumer.ts` tool surface, `07-DYNAMIC-TESTS.md` §item 4 protocol.
