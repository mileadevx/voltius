import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { useVaultStore } from "@/stores/vaultStore";

export function VaultPicker({
  vaultId,
  onChange,
}: {
  vaultId: string;
  onChange: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { vaults, selectVaultOnly } = useVaultStore();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Offline edition: local vaults only — every vault is writable.
  const canWrite = (_vId: string): boolean => true;

  const allVaults = vaults
    .filter((v) => !v.teamId)
    .map((v) => ({ id: v.id, name: v.name, team: false }));

  const currentId = vaultId || "personal";
  const currentVault = allVaults.find((v) => v.id === currentId);
  const label = currentVault?.name ?? t("common.entity.personal");

  const handleOpen = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPos({ top: rect.bottom + 4, left: rect.left });
    }
    setOpen((o) => !o);
  };

  const select = (id: string) => {
    if (!canWrite(id)) return;
    onChange(id);
    selectVaultOnly(id);
    setOpen(false);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className="flex items-center gap-1 text-xs select-none transition-opacity hover:opacity-80"
        style={{ color: "var(--t-text-dim)" }}
      >
        <span>{label}</span>
        <Icon icon="lucide:chevron-down" width={11} style={{ color: "var(--t-text-dim)" }} />
      </button>

      {open && createPortal(
        <>
          <div className="fixed inset-0 z-9998" onClick={() => setOpen(false)} />
          <div
            ref={dropdownRef}
            className="surface-float fixed z-9999 p-1.5 min-w-52"
            style={{
              top: pos.top,
              left: pos.left,
            }}
          >
            {allVaults.map((v) => {
              const selected = v.id === currentId;
              const writable = canWrite(v.id);
              const role = "";
              const blocked = !writable;

              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => select(v.id)}
                  disabled={blocked}
                  className="w-full flex items-center gap-2.5 p-3 rounded-lg text-sm font-medium-bold transition-colors"
                  style={{ color: "var(--t-text-secondary)", cursor: blocked ? "default" : "pointer", opacity: !writable ? 0.45 : 1 }}
                  onMouseEnter={(e) => { if (!blocked) { (e.currentTarget as HTMLButtonElement).style.background = "var(--t-bg-card-hover)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-primary)"; } }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--t-text-secondary)"; }}
                >
                  <Icon icon="lucide:vault" width={14} className="shrink-0" style={{ color: "var(--t-text-muted)" }} />
                  <span className="flex-1 text-left text-(--t-text-primary) truncate">
                    {v.name}
                  </span>
                  {!writable && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0" style={{ color: "var(--t-text-dim)", background: "var(--t-bg-elevated)" }}>
                      {t("shared.vaultPicker.memberBadge")}
                    </span>
                  )}
                  {writable && role && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0" style={{ color: "var(--t-text-dim)", background: "var(--t-bg-elevated)" }}>
                      {role}
                    </span>
                  )}
                  {selected && (
                    <span className="[&_path]:stroke-[2.5] shrink-0">
                      <Icon icon="lucide:check" width={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>,
        document.body
      )}
    </>
  );
}
