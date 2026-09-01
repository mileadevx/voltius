import { create } from "zustand";

// Offline edition: teams are removed. The entity stores, forms and cards still
// weave vault-scoping and permission reads through this store, so it remains
// as a typed empty-state shim — there are no teams, members, roles or
// invitations, and every mutation is a no-op. Nothing here talks to any
// server; a legacy `team:` id only ever resolves to "not found".

export interface Team { id: string; name: string; role_ids: string[]; [k: string]: unknown }
export interface TeamMember { user_id: string; handle: string; role_ids: string[]; is_online: boolean; [k: string]: unknown }
export interface TeamRole { id: string; name: string; position: number; is_builtin: boolean; permissions: number; [k: string]: unknown }
export interface PendingInvitation { id: string; [k: string]: unknown }
export interface MyPendingInvitation { id: string; team_id: string; team_name: string; role: string; inviter_display_name: string | null; [k: string]: unknown }

interface TeamStore {
  teams: Team[];
  membersByTeam: Record<string, TeamMember[]>;
  rolesByTeam: Record<string, TeamRole[]>;
  pendingInvitationsByTeam: Record<string, PendingInvitation[]>;
  myPendingInvitations: MyPendingInvitation[];
  activeTeamId: string | null;
  loading: boolean;
  self: { userId: string; online: boolean } | null;

  loadTeams: () => Promise<void>;
  createTeam: (name: string) => Promise<Team>;
  loadMembers: (teamId: string) => Promise<void>;
  addMember: (teamId: string, email: string, role?: string) => Promise<void>;
  addMemberById: (teamId: string, userId: string, role?: string) => Promise<{ status: "pending" | "already_member" }>;
  removeMember: (teamId: string, userId: string) => Promise<void>;
  setActiveTeam: (teamId: string | null) => void;
  getActiveMembers: () => TeamMember[];
  setMemberOnline: (userId: string, online: boolean) => void;
  setSelfOnline: (userId: string, online: boolean) => void;
  loadPendingInvitations: (teamId: string) => Promise<void>;
  loadMyPendingInvitations: () => Promise<void>;
  removeTeam: (teamId: string) => void;
  loadRoles: (teamId: string) => Promise<void>;
  createRole: (teamId: string, name: string, permissions: number, color?: string) => Promise<TeamRole>;
  updateRole: (teamId: string, roleId: string, updates: { name?: string; permissions?: number; color?: string; position?: number }) => Promise<void>;
  deleteRole: (teamId: string, roleId: string) => Promise<void>;
  assignMemberRole: (teamId: string, userId: string, roleId: string) => Promise<void>;
  removeMemberRole: (teamId: string, userId: string, roleId: string) => Promise<void>;
}

export const useTeamStore = create<TeamStore>()(() => ({
  teams: [],
  membersByTeam: {},
  rolesByTeam: {},
  pendingInvitationsByTeam: {},
  myPendingInvitations: [],
  activeTeamId: null,
  loading: false,
  self: null,

  loadTeams: async () => {},
  createTeam: async () => { throw new Error("Teams are not available in this edition"); },
  loadMembers: async () => {},
  addMember: async () => {},
  addMemberById: async () => ({ status: "already_member" }),
  removeMember: async () => {},
  setActiveTeam: () => {},
  getActiveMembers: () => [],
  setMemberOnline: () => {},
  setSelfOnline: () => {},
  loadPendingInvitations: async () => {},
  loadMyPendingInvitations: async () => {},
  removeTeam: () => {},
  loadRoles: async () => {},
  createRole: async () => { throw new Error("Teams are not available in this edition"); },
  updateRole: async () => {},
  deleteRole: async () => {},
  assignMemberRole: async () => {},
  removeMemberRole: async () => {},
}));
