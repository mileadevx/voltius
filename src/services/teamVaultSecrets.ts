// Offline edition: team vault secrets are removed. These helpers remain as
// typed no-ops for the residual vault-scoped secret plumbing in the stores.
export async function saveTeamVaultSecret(_teamId: string, _localKey: string, _value: string): Promise<void> {}
export async function saveExistingTeamVaultSecret(_teamId: string, _localKey: string): Promise<void> {}
export function resolveTeamIdForVaultId(_vaultId: string | null | undefined): string | null {
  return null;
}
export async function saveTeamVaultSecretForVault(..._args: unknown[]): Promise<void> {}
export async function deleteTeamVaultSecretForVault(..._args: unknown[]): Promise<void> {}
export async function hydrateTeamVaultSecrets(_teamId: string): Promise<void> {}
export async function backfillExistingTeamVaultSecrets(_teamId: string): Promise<void> {}
