import { create } from "zustand";

// Offline edition: team vaults cannot exist; residual readers see "idle".
export type TeamVaultStatus = "idle" | "loading" | "ready" | "offline" | "error" | "forbidden" | "payment_required" | "awaiting_key";

interface TeamVaultStateStore {
  statusByTeamId: Record<string, TeamVaultStatus>;
  setStatus: (teamId: string, status: TeamVaultStatus) => void;
}

export const useTeamVaultStateStore = create<TeamVaultStateStore>()(() => ({
  statusByTeamId: {},
  setStatus: () => {},
}));
