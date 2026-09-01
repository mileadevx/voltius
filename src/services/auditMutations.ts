
export type AuditObjectType = "connection" | "identity" | "key" | "snippet" | "folder" | "port_forward";
export type AuditMutation = "created" | "updated" | "deleted";

interface AuditMutationTarget {
  id: string;
  name?: string | null;
  vault_id?: string | null;
}

export function reportAuditMutation(
  _objectType: AuditObjectType,
  _mutation: AuditMutation,
  _target: AuditMutationTarget,
  _metadata?: Record<string, unknown>,
): void {
}
