import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useTranslation } from "react-i18next";
import { getVersion } from "@tauri-apps/api/app";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useUIStore } from "@/stores/uiStore";

const LINKS = [
  { icon: "lucide:github",       key: "github",        sub: "VoltiusApp/voltius",   href: "https://github.com/VoltiusApp/voltius" },
  { icon: "lucide:book-open",    key: "documentation", sub: "docs.voltius.app",     href: "https://docs.voltius.app" },
  { icon: "lucide:twitter",      key: "x",             sub: "@VoltiusApp",          href: "https://x.com/VoltiusApp" },
  { icon: "lucide:coffee",       key: "kofi",          sub: "ko-fi.com/kipavy",     href: "https://ko-fi.com/kipavy" },
  { icon: "lucide:mail",         key: "contact",       sub: "contact@voltius.app",  href: "mailto:contact@voltius.app" },
];
import LogoBadge from "@/components/layout/LogoBadge";

export default function AboutSection() {
  const { t } = useTranslation();
  const [appVersion, setAppVersion] = useState<string | null>(null);

  useEffect(() => {
    getVersion().then(setAppVersion).catch(() => setAppVersion("unknown"));
  }, []);

  return (
    <div className="p-6 max-w-lg space-y-6">
      {/* App version */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-(--t-text-dim)">
          {t("settings.about.versionTitle")}
        </h3>
        <div
          className="rounded-lg px-4 py-3 flex items-center gap-3 bg-(--t-bg-elevated) border border-(--t-border)"
        >
          <LogoBadge size={10} />
          <div>
            <p className="text-sm font-medium text-(--t-text-primary)">Voltius</p>
            <p className="text-xs mt-0.5 text-(--t-text-dim)">
              {appVersion ? `v${appVersion}` : t("settings.about.loading")}
            </p>
          </div>
        </div>
      </div>

            {/* Links */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-(--t-text-dim)">
          {t("settings.about.linksTitle")}
        </h3>
        <div className="space-y-2">
          {LINKS.map(({ icon, key, sub, href }) => (
            <button
              key={href}
              type="button"
              onClick={() => void openUrl(href)}
              className="w-full text-left rounded-lg px-4 py-3 flex items-center gap-3 bg-(--t-bg-elevated) border border-(--t-border) transition-colors hover:border-(--t-border-hover)"
            >
              <Icon icon={icon} width={20} className="text-(--t-text-primary) shrink-0" />
              <div>
                <p className="text-sm font-medium text-(--t-text-primary)">{t(`settings.about.links.${key}`)}</p>
                <p className="text-xs mt-0.5 text-(--t-text-dim)">{sub}</p>
              </div>
              <Icon icon="lucide:external-link" width={20} className="ml-auto text-(--t-text-dim)" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => useUIStore.getState().openSettings("diagnostics")}
            className="w-full text-left rounded-lg px-4 py-3 flex items-center gap-3 bg-(--t-bg-elevated) border border-(--t-border) transition-colors hover:border-(--t-border-hover)"
          >
            <Icon icon="lucide:bug" width={20} className="text-(--t-text-primary) shrink-0" />
            <p className="text-sm font-medium text-(--t-text-primary)">{t("settings.about.reportBug")}</p>
          </button>
        </div>
      </div>
    </div>
  );
}
