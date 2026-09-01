import type { Connection } from "@/types";

export interface ConnectionPresence {
  primary: { id: string; handle: string };
  overflow: number;
  /** All non-self handles in usage order (primary first). Useful for tooltips. */
  allHandles: string[];
}

/**
 * Offline edition: no presence — a host card never shows teammate avatars.
 */
export function useConnectionPresence(_connection: Connection): ConnectionPresence | null {
  return null;
}
