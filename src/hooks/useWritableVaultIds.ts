import { useMemo } from "react";
import { useVaultStore } from "@/stores/vaultStore";

/**
 * Maps a local vault UUID to the stored team ID at save time, so vault_id is
 * portable across accounts.  "personal" is left as-is. (Offline edition: no
 * vault can carry a teamId any more; kept for saved-state compatibility.)
 */
export function resolveVaultIdForSave(vaultId: string): string {
  if (vaultId === "personal") return "personal";
  const vaults = useVaultStore.getState().vaults;
  const vault = vaults.find((v) => v.id === vaultId);
  return vault?.teamId ?? vaultId;
}

/**
 * Returns the single vault ID the current user should default to when creating
 * new items.  Prefers the first writable selected vault; falls back to "personal".
 * (Offline edition: every local vault is writable — no team permission checks.)
 */
export function useDefaultVaultId(): string {
  const selectedVaultIds = useVaultStore((s) => s.selectedVaultIds);
  return useMemo(() => {
    for (const vid of selectedVaultIds) {
      if (vid === "personal") return vid;
      const vault = useVaultStore.getState().vaults.find((v) => v.id === vid);
      if (vault && !vault.teamId) return vault.id;
    }
    return "personal";
  }, [selectedVaultIds]);
}
