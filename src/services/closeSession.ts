import { useSessionStore } from "@/stores/sessionStore";

/** Tear down a session: disconnect and drop it. */
export function closeSession(sessionId: string): void {
  const session = useSessionStore.getState().sessions.find((s) => s.id === sessionId);
  // disconnect() is async; removeSession() drops it synchronously so it can't linger as an ungrouped tab
  if (session?.status === "connected" || session?.status === "connecting") {
    void useSessionStore.getState().disconnect(sessionId);
  }
  useSessionStore.getState().removeSession(sessionId);
}
