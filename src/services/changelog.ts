// Offline edition: the changelog ships inside the app bundle — no network
// fetch, no cache fallback needed.
import changelogText from "../../CHANGELOG.md?raw";

export interface ChangelogGroup {
  label: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  groups: ChangelogGroup[];
}

/** The bundled raw CHANGELOG.md. */
export async function fetchChangelog(): Promise<string | null> {
  return changelogText;
}

const ENTRY_RE = /^##\s+\[(?<version>[^\]]+)\]\s*-\s*(?<date>.+)$/;
const GROUP_RE = /^###\s+(?<label>.+)$/;
const BULLET_RE = /^[-*]\s+(?<text>.+)$/;
const LINK_RE = /\[([^\]]+)\]\([^)]+\)/g;

/** Parse Keep-a-Changelog markdown into structured entries, skipping [Unreleased]. */
export function parseChangelog(raw: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let entry: ChangelogEntry | null = null;
  let group: ChangelogGroup | null = null;

  for (const rawLine of raw.split("\n")) {
    const line = rawLine.trimEnd();

    const entryMatch = line.match(ENTRY_RE);
    if (entryMatch?.groups) {
      const version = entryMatch.groups.version.trim();
      group = null;
      if (/unreleased/i.test(version)) {
        entry = null;
        continue;
      }
      entry = { version, date: entryMatch.groups.date.trim(), groups: [] };
      entries.push(entry);
      continue;
    }

    if (!entry) continue;

    const groupMatch = line.match(GROUP_RE);
    if (groupMatch?.groups) {
      group = { label: groupMatch.groups.label.trim(), items: [] };
      entry.groups.push(group);
      continue;
    }

    const bulletMatch = line.match(BULLET_RE);
    if (bulletMatch?.groups && group) {
      group.items.push(bulletMatch.groups.text.replace(LINK_RE, "$1").trim());
    }
  }

  return entries;
}

type Semver = [number, number, number];

export function parseSemver(v: string): Semver {
  const [core] = v.replace(/^v/, "").split(/[-+]/);
  const [maj, min, patch] = core.split(".").map((n) => parseInt(n, 10) || 0);
  return [maj, min, patch];
}

/** -1 | 0 | 1 comparing a to b. */
export function cmpSemver(a: string, b: string): number {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return 0;
}

/** True when feature version a is newer than b. */
export function isNewerFeature(a: string, b: string): boolean {
  return cmpSemver(a, b) > 0;
}
