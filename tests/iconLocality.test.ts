import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "fs";
import path from "path";
import { iconLoaded } from "@iconify/react";
import { preloadIcons } from "@/utils/icons";

// AEGIS-0005: every icon literal under a host-owned prefix must be registered
// locally by preloadIcons(). @iconify/react silently falls back to fetching
// https://api.iconify.design for anything missing — a network request the
// offline app must never make (and the CSP no longer permits).
const SRC = path.resolve(__dirname, "../src");
const ICON_LITERAL = /\b(lucide|simple-icons|devicon-plain|devicon|custom):([a-z0-9-]+)/g;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

function referencedIcons(): { icon: string; file: string }[] {
  const out: { icon: string; file: string }[] = [];
  for (const file of walk(SRC)) {
    const content = readFileSync(file, "utf8");
    for (const [, prefix, name] of content.matchAll(ICON_LITERAL)) {
      out.push({ icon: `${prefix}:${name}`, file: path.relative(SRC, file) });
    }
  }
  return out;
}

describe("icon locality", () => {
  it("registers every referenced prefixed icon locally (no api.iconify.design fallback)", () => {
    preloadIcons();
    const missing = referencedIcons().filter(({ icon }) => !iconLoaded(icon));
    expect(missing.map(({ icon, file }) => `${icon} (${file})`)).toEqual([]);
  });

  it("keeps api.iconify.design out of the Tauri CSP", () => {
    const conf = JSON.parse(
      readFileSync(path.resolve(__dirname, "../src-tauri/tauri.conf.json"), "utf8"),
    );
    expect(conf.app.security.csp).not.toContain("api.iconify.design");
  });
});
