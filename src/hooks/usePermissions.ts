import { useMemo } from "react";
import type { Permission } from "@/services/permissions";

export type CanFn = (permission: Permission, vaultId?: string | null) => boolean;

/**
 * Offline edition: local vaults only — every permission the app itself grants
 * is granted here; team-vault role bits no longer exist.
 */
export function usePermissions(): CanFn {
  return useMemo(() => (_permission: Permission, _vaultId?: string | null) => true, []);
}
