// Offline edition: team vaults and their cloud persistence are removed. The
// entity stores still weave vault-scoping through their CRUD paths, so these
// helpers remain as typed no-ops — isTeamVaultId() can only return true for
// legacy `team:` ids written by an older install, and in that case the object
// is simply left untouched locally (never sent anywhere).
export type TeamObjectType =
  | "connection"
  | "identity"
  | "key"
  | "folder"
  | "snippet"
  | "snippet_folder"
  | "port_forwarding_rule";

interface PersistableTeamObject {
  id: string;
  name?: string;
  folder_id?: string;
}

export async function saveTeamVaultObject<T extends PersistableTeamObject>(
  _teamId: string,
  _objectType: TeamObjectType,
  _item: T,
): Promise<void> {
  // no-op: team vaults no longer exist
}

export async function removeTeamVaultObject(
  _teamId: string,
  _objectId: string,
): Promise<void> {
  // no-op: team vaults no longer exist
}

/** No cloud sync exists in the offline edition; mutation hooks call this no-op. */
export function scheduleSync(): void {}
