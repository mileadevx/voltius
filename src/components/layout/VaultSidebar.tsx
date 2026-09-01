import { Icon } from "@iconify/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useVaultStore } from "@/stores/vaultStore";
import { useOrphanVaultIds } from "@/hooks/useAccessibleVaultIds";
import { unknownVaultLabel } from "@/hooks/accessibleVaults";
import LogoBadge from "./LogoBadge";
import { useUIStore } from "@/stores/uiStore";
import { useRipple } from "@/hooks/useRipple";
import { SidebarAccountButton } from "./SidebarAccountButton";
import { CreateVaultModal } from "@/components/shared/CreateVaultModal";

// Offline edition: no cloud accounts, teams, invitations, Pro limits or
// updater — the sidebar lists local vaults only.

function getInitials(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

export default function VaultSidebar() {
  const vaults = useVaultStore((s) => s.vaults);
  const selectedVaultIds = useVaultStore((s) => s.selectedVaultIds);
  const selectVaultOnly = useVaultStore((s) => s.selectVaultOnly);
  const addVault = useVaultStore((s) => s.addVault);
  const homeView = useUIStore((s) => s.homeView);
  const setHomeView = useUIStore((s) => s.setHomeView);
  const openSettings = useUIStore((s) => s.openSettings);
  const openWhatsNew = useUIStore((s) => s.openWhatsNew);

  const orphanVaultIds = useOrphanVaultIds();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleCreateVault = (name: string) => {
    const vault = addVault(name);
    selectVaultOnly(vault.id);
    setHomeView(false);
    setShowCreateModal(false);
  };

  return (
    <aside
      className="flex flex-col shrink-0 items-center gap-2.5 overflow-hidden bg-transparent"
      style={{ width: "4.75rem" }}
    >
      {/* App icon */}
      <AppIconButton isActive={homeView} onClick={() => setHomeView(true)} />

      <div className="w-7 h-px my-1 shrink-0" style={{ background: "var(--t-border)" }} />

      <div
        data-testid="vault-sidebar-scroll-area"
        className="flex flex-col items-center gap-2.5 min-h-0 overflow-y-auto overflow-x-hidden w-full scrollbar-none"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {/* Local vault buttons */}
        {vaults.filter((v) => !v.teamId).map((vault) => {
          const isActive = selectedVaultIds.includes(vault.id) && !homeView;
          return (
            <div key={vault.id} className="relative flex items-center justify-center w-full shrink-0">
              <VaultButton
                initial={getInitials(vault.name)}
                label={vault.name}
                isActive={isActive}
                onClick={() => {
                  selectVaultOnly(vault.id);
                  setHomeView(false);
                }}
              />
            </div>
          );
        })}

        {/* Unnamed vaults, kept visible so their hosts stay reachable */}
        {orphanVaultIds.map((id) => {
          const isActive = selectedVaultIds.includes(id) && !homeView;
          return (
            <div key={id} className="relative flex items-center justify-center w-full shrink-0">
              <VaultButton
                initial="?"
                label={unknownVaultLabel(id)}
                isActive={isActive}
                onClick={() => {
                  selectVaultOnly(id);
                  setHomeView(false);
                }}
              />
            </div>
          );
        })}

        {/* Add vault */}
        <AddVaultButton onClick={() => setShowCreateModal(true)} />
      </div>

      {showCreateModal && (
        <CreateVaultModal
          onConfirm={handleCreateVault}
          onCancel={() => setShowCreateModal(false)}
        />
      )}

      <div className="flex-1" />

      {/* Account */}
      <SidebarAccountButton />

      {/* What's new */}
      <WhatsNewButton onClick={() => openWhatsNew()} />

      {/* Settings */}
      <SettingsButton onClick={() => openSettings()} />
    </aside>
  );
}

function ActivePip({ active }: { active: boolean }) {
  return (
    <span
      className="absolute left-0 rounded-r-full"
      style={{
        width: 4,
        height: active ? 40 : 20,
        background: "var(--t-text-primary)",
        transition: "height 150ms ease",
      }}
    />
  );
}

function AppIconButton({ isActive, onClick }: { isActive: boolean; onClick: () => void }) {
  const { t } = useTranslation();
  const { createRipple, rippleEls } = useRipple();
  const [hovered, setHovered] = useState(false);
  const borderRadius = isActive || hovered ? "0.75rem" : "1.375rem";
  return (
    <div
      className="relative flex items-center justify-center w-full shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {(isActive || hovered) && <ActivePip active={isActive} />}
      <button
        onClick={onClick}
        onPointerDown={createRipple}
        title={t("layout.vaultSidebar.home")}
        className="relative overflow-hidden"
        style={{ background: "none", border: "none", padding: 0 }}
      >
        {rippleEls}
        <LogoBadge size={11} active={isActive} borderRadius={borderRadius} />
      </button>
    </div>
  );
}

function VaultButton({
  initial,
  label,
  isActive,
  onClick,
}: {
  initial: string;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  const { createRipple, rippleEls } = useRipple();
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className="relative flex items-center justify-center w-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {(isActive || hovered) && <ActivePip active={isActive} />}
      <button
        onClick={onClick}
        onPointerDown={createRipple}
        title={label}
        className="flex items-center justify-center text-base font-bold relative overflow-hidden transition-all"
        style={{
          width: 44,
          height: 44,
          background: isActive
            ? "linear-gradient(145deg, color-mix(in srgb, var(--t-accent) 80%, #ffffff 20%) 0%, var(--t-accent) 60%, color-mix(in srgb, var(--t-accent) 85%, #000000 15%) 100%)"
            : "var(--t-bg-elevated)",
          color: isActive ? "#fff" : "var(--t-text-secondary)",
          borderRadius: isActive ? "0.75rem" : "1.375rem",
          boxShadow: isActive
            ? "var(--t-ring), 0 6px 14px -6px color-mix(in srgb, var(--t-accent) 55%, transparent), var(--t-highlight)"
            : "var(--t-ring), inset 0 1px 0 rgba(255,255,255,0.05)",
          transition: "border-radius 200ms, background 200ms",
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.borderRadius = "0.75rem";
            (e.currentTarget as HTMLButtonElement).style.background = "var(--t-accent)";
            (e.currentTarget as HTMLButtonElement).style.color = "#fff";
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.borderRadius = "1.375rem";
            (e.currentTarget as HTMLButtonElement).style.background = "var(--t-bg-elevated)";
            (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-secondary)";
          }
        }}
      >
        {rippleEls}
        {initial}
      </button>
    </div>
  );
}

function WhatsNewButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  const { createRipple, rippleEls } = useRipple();
  return (
    <button
      onClick={onClick}
      onPointerDown={createRipple}
      title={t("layout.vaultSidebar.whatsNew")}
      className="flex items-center justify-center mb-3 relative overflow-hidden transition-all shrink-0"
      style={{
        width: 44,
        height: 44,
        borderRadius: "1.375rem",
        background: "transparent",
        color: "var(--t-text-dim)",
        transition: "border-radius 200ms, background 200ms, color 200ms",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "0.75rem";
        (e.currentTarget as HTMLButtonElement).style.background = "var(--t-bg-elevated)";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-primary)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "1.375rem";
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-dim)";
      }}
    >
      {rippleEls}
      <Icon icon="lucide:megaphone" width={20} />
    </button>
  );
}

function SettingsButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  const { createRipple, rippleEls } = useRipple();
  return (
    <button
      onClick={onClick}
      onPointerDown={createRipple}
      title={t("layout.vaultSidebar.settings")}
      className="flex items-center justify-center mb-3 relative overflow-hidden transition-all shrink-0"
      style={{
        width: 44,
        height: 44,
        borderRadius: "1.375rem",
        background: "transparent",
        color: "var(--t-text-dim)",
        transition: "border-radius 200ms, background 200ms, color 200ms",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "0.75rem";
        (e.currentTarget as HTMLButtonElement).style.background = "var(--t-bg-elevated)";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-primary)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "1.375rem";
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-dim)";
      }}
    >
      {rippleEls}
      <Icon icon="lucide:settings" width={20} />
    </button>
  );
}

function AddVaultButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  const { createRipple, rippleEls } = useRipple();
  return (
    <button
      onClick={onClick}
      onPointerDown={createRipple}
      title={t("layout.vaultSidebar.addVault")}
      className="flex items-center justify-center relative overflow-hidden transition-all shrink-0"
      style={{
        width: 44,
        height: 44,
        borderRadius: "1.375rem",
        border: "2px dashed var(--t-border)",
        background: "transparent",
        color: "var(--t-text-dim)",
        transition: "border-radius 200ms, background 200ms, color 200ms",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "0.75rem";
        (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--t-accent)";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-accent)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderRadius = "1.375rem";
        (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--t-border)";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-dim)";
      }}
    >
      {rippleEls}
      <Icon icon="lucide:plus" width={20} />
    </button>
  );
}
