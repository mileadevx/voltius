// Offline edition: team vault permission checks are removed. Everything a
// local vault needs is granted; a team vault cannot exist.
export function canEditVault(_vaultId: string | null | undefined): boolean {
  return true;
}
export function canReadVault(_vaultId: string | null | undefined): boolean {
  return true;
}

export type TransferOperation = "move" | "copy";
export function buildTeamVaultTransferPlan(..._args: unknown[]): { allowed: boolean; operations: TransferOperation[] } {
  // Offline edition: every vault is local, so a move/copy is always allowed
  // and needs no team-side key transfers.
  return { allowed: true, operations: [] };
}
