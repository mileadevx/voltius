import { create } from "zustand";

// Offline edition: presence broadcasting is removed; the store remains as an
// empty-state shim for any residual reader.
interface ConnectionPresenceState {
  usageByConnection: Record<string, string[]>;
  myUserId: string;
  broadcastUsage: (connectionId: string) => void;
  clearUsage: (connectionId: string) => void;
  setMyUserId: (id: string) => void;
}

export const useConnectionPresenceStore = create<ConnectionPresenceState>()(() => ({
  usageByConnection: {},
  myUserId: "",
  broadcastUsage: () => {},
  clearUsage: () => {},
  setMyUserId: () => {},
}));
