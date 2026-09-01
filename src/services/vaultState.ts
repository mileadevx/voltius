// Offline edition: cloud settings-sync is removed. These helpers remain
// because the plugin import/export domain still needs to describe the local
// vault state (entity files + decrypted blob shape) — with no sync running,
// exclusions are always empty and nothing is filtered.

/** Must mirror ENTITY_FILES in src-tauri/src/commands/sync.rs. */
export const ENTITY_FILES = [
  "connections.json",
  "identities.json",
  "ssh_keys.json",
  "folders.json",
  "snippets.json",
  "snippet_folders.json",
  "port_forwarding_rules.json",
] as const;

export interface BlobPayload {
  files: Record<string, string>;
  secrets: Record<string, string>;
  /** Per-secret last-write timestamps; a key here but not in `secrets` is a deletion tombstone. */
  secret_clocks?: Record<string, string>;
}

/** No sync ⇒ nothing is ever excluded from a local export. */
export function getExcludedObjectIds(): Set<string> {
  return new Set();
}

/** No sync ⇒ no plugin-owned files are held back from the blob. */
export function getPluginSkippedSyncFiles(): string[] {
  return [];
}
