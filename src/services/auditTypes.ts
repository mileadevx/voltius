// Offline edition: the server audit API is gone; these shared shapes remain
// for the local audit log (localAuditService) and its export filters, mirrored
// verbatim from the removed auditService so persisted local logs stay valid.
export interface AuditLog {
  id: number;
  team_id: string;
  vault_id: string | null;
  actor_id: string;
  actor_name: string;
  action: string;
  source: "server" | "client";
  target_type: string | null;
  target_id: string | null;
  target_name: string | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface AuditFilters {
  actions?: string[];
  actor_id?: string;
  from?: string;
  to?: string;
  page: number;
  per_page: number;
}
