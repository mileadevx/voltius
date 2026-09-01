import { useSessionStore } from "./sessionStore";
import { type BackoffStore, runBackoff } from "./reconnectBackoffCore";

const liveStore: BackoffStore = {
  status: (id) => useSessionStore.getState().sessions.find((s) => s.id === id)?.status,
  exists: (id) => useSessionStore.getState().sessions.some((s) => s.id === id),
  markReconnecting: (id) => useSessionStore.getState().markConnecting(id),
  markConnected: (id) => useSessionStore.getState().markConnected(id),
  sessionEnded: (_id) => {},
  markError: (id, msg, code) => useSessionStore.getState().markError(id, msg, code),
  attempt: (id) => useSessionStore.getState().reconnectAttempt(id),
};

export function reconnectWithBackoff(sessionId: string): Promise<boolean> {
  // The drop may be another device closing a shared session — pull manifests
  // now so the tombstone can tear this tab down instead of the loop retrying.
  return runBackoff(sessionId, liveStore);
}
