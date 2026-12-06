/**
 * OFFSIDE JERSEYS — store config (the one place for slug → badge/label/color
 * mappings and brand constants). Pure data + tiny helpers: safe in server and
 * client components. Store-owned file (src/custom/**, merge=ours).
 */
import type { CategoryNode } from "@/lib/catalog";
import { byLocale } from "@/lib/localized";

/* ───────────── Brand ───────────── */

/** Fixed brand colors (the same in both themes). Theme colors live in theme.css. */
export const BRAND = {
  navy: "#0E2346",
  yellow: "#FFE300",
  orange: "#F16A21",
  chalk: "#F4F1EA",
} as const;

/**
 * The owner's logo (transparent PNG, 1081×1080): ring + ball + "OFFSIDE JERSEYS"
 * in navy. The site shows LOGO_MARK (the ring + ball emblem, cropped by
 * scripts/custom/brand-assets.mjs) + an HTML wordmark in the theme's text color,
 * so it reads in light and dark. The full lockup is used in og.png.
 * The admin logo (Settings → logo URL) wins over both when set.
 */
export const LOGO_FILE: string | null = "/custom/logo.png";
export const LOGO_MARK = "/custom/logo-mark-96.png";
/** Big emblem for the hero fallback (no hero image set). */
export const LOGO_MARK_LARGE = "/custom/logo-mark-640.webp";
/** The emblem without its ring (same canvas): the hero turns <Ring> around it. */
export const LOGO_BALL_LARGE = "/custom/logo-ball-640.webp";
export const LOGO_BALL_SMALL = "/custom/logo-ball-480.webp";
export const OG_IMAGE = "/custom/og.png";
export const FAVICON = "/custom/favicon.png";

/* ───────────── Versions (parent categories) ───────────── */

export type VersionKey = "player-version" | "fan-version" | "economy" | "kids" | "tracks";

export type Version = {
  slug: VersionKey;
  badge: string;
  labelAr: string;
  labelEn: string;
  labelHe: string;
  /** Badge fill (a hex, or a theme variable for ECONOMY). */
  color: string;
  /** Text color on `color` (navy on yellow/orange, always ≥ 4.5:1). */
  ink: string;
  /** Big faint "shirt number" on the dressing-room board (home). */
  number: string;
  /** Price label shown on the version card (null = don't show a price). */
  price: number | null;
};

export const VERSIONS: Version[] = [
  { slug: "player-version", badge: "PLAYER", labelAr: "نسخة لاعب", labelEn: "Player version", labelHe: "גרסת שחקן", color: BRAND.yellow, ink: BRAND.navy, number: "10", price: 120 },
  { slug: "fan-version", badge: "FAN", labelAr: "نسخة جمهور", labelEn: "Fan version", labelHe: "גרסת אוהדים", color: BRAND.orange, ink: BRAND.navy, number: "12", price: 100 },
  // Chalk on light pages would vanish: navy badge in light mode, chalk in dark (theme.css).
  { slug: "economy", badge: "ECO PLAYER", labelAr: "نسخة لاعب اقتصادية", labelEn: "Economy player version", labelHe: "גרסת שחקן חסכונית", color: "var(--ofs-economy)", ink: "var(--ofs-economy-ink)", number: "08", price: 80 },
  { slug: "kids", badge: "KIDS", labelAr: "أطفال", labelEn: "Kids", labelHe: "ילדים", color: "#7F9CD6", ink: BRAND.navy, number: "06", price: null },
  { slug: "tracks", badge: "TRACK", labelAr: "تراكات", labelEn: "Tracksuits", labelHe: "טרנינגים", color: "#A8A39A", ink: BRAND.navy, number: "90", price: null },
];

/** The version's label in the page language (Hebrew on /he). */
export const versionLabel = (v: Version, locale: string) => byLocale(locale, v.labelAr, v.labelEn, v.labelHe);

const BY_SLUG = new Map(VERSIONS.map((v) => [v.slug as string, v]));

/** Version of a top-level category slug (null for anything else). */
export function versionOf(slug: string | null | undefined): Version | null {
  return slug ? (BY_SLUG.get(slug) ?? null) : null;
}

/** Version of a category slug, top level or team ("player-version-barcelona" → PLAYER). */
export function versionOfSlug(slug: string | null | undefined): Version | null {
  if (!slug) return null;
  return versionOf(slug) ?? VERSIONS.find((v) => slug.startsWith(`${v.slug}-`)) ?? null;
}

/** Version of a product: its category's parent, or the category itself when top level (kids, tracks). */
export function versionOfProduct(p: { parentCategorySlug: string | null; categorySlug: string | null }): Version | null {
  return versionOf(p.parentCategorySlug) ?? versionOf(p.categorySlug);
}

/* ───────────── Teams (child categories) ───────────── */

/**
 * Accent colors per team key (slug suffix). Plain colors only, no crests —
 * team visuals come from category images the owner uploads. A team without an
 * entry gets a stable color from TEAM_FALLBACK.
 */
export const TEAM_COLORS: Record<string, string> = {
  barcelona: "#A50044",
  "real-madrid": "#D4AF37",
  "al-nassr": "#F5C400",
  "inter-miami": "#F7B5CD",
  liverpool: "#C8102E",
  "man-city": "#6CABDD",
  psg: "#1C3F94",
  bayern: "#DC052D",
  inter: "#0068A8",
  "ac-milan": "#E30613",
  argentina: "#75AADB",
  portugal: "#DA291C",
  france: "#2541B2",
  brazil: "#FFDF00",
  spain: "#C60B1E",
  morocco: "#C1272D",
  algeria: "#006233",
  germany: "#C9C3B8",
  egypt: "#CE1126",
  netherlands: "#F36C21",
  england: "#CF081F",
  arsenal: "#EF0107",
};

const TEAM_FALLBACK = ["#FFE300", "#F16A21", "#7F9CD6", "#C9C3B8", "#4ADE80", "#F472B6"];

export function teamColor(key: string, accent?: string | null): string {
  if (accent && /^#[0-9a-fA-F]{6}$/.test(accent)) return accent;
  if (TEAM_COLORS[key]) return TEAM_COLORS[key];
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TEAM_FALLBACK[h % TEAM_FALLBACK.length];
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const INK_DARK = "#07080B";

/** Readable ink (near-black or chalk) on a hex background: whichever contrasts more. */
export function inkOn(hex: string): string {
  return contrast(hex, INK_DARK) >= contrast(hex, BRAND.chalk) ? INK_DARK : BRAND.chalk;
}

/**
 * Background + ink for text on a team color with WCAG AA (4.5:1) for small text.
 * Mid-tone colors (many kit reds) reach ~4.3 with either ink; those are
 * darkened in small steps until chalk passes, so the hue stays recognisable.
 */
export function readableOn(hex: string): { bg: string; ink: string } {
  let bg = hex;
  for (let i = 0; i < 12; i++) {
    const ink = inkOn(bg);
    if (contrast(bg, ink) >= 4.5) return { bg, ink };
    const n = parseInt(bg.slice(1), 16);
    const d = (c: number) => Math.round(c * 0.92);
    bg = `#${[d((n >> 16) & 255), d((n >> 8) & 255), d(n & 255)].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  }
  return { bg, ink: BRAND.chalk };
}

/** "Real Madrid" → "RM", "Barcelona" → "BAR", "برشلونة" → "بر", "البرتغال" → "بر" (Arabic article «ال» dropped). */
export function initials(name: string): string {
  const words = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => (/^ال/.test(w) && w.length > 3 ? w.slice(2) : w));
  if (words.length > 1) return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const w = words[0] ?? "";
  return /^[A-Za-z]/.test(w) ? w.slice(0, 3).toUpperCase() : w.slice(0, 2);
}

/** Team key of a child category: slug without its parent's prefix ("economy-barcelona" → "barcelona"). */
export function teamKey(childSlug: string, parentSlug: string | null | undefined): string {
  return parentSlug && childSlug.startsWith(`${parentSlug}-`) ? childSlug.slice(parentSlug.length + 1) : childSlug;
}

export type TeamEntry = {
  key: string;
  nameAr: string;
  nameEn: string;
  /** Hebrew name when the admin filled it (pick() falls back to Arabic). */
  nameHe: string | null;
  imageUrl: string | null;
  color: string;
  /** One link per version this team appears in, in version order. */
  versions: { slug: string; version: Version; productCount: number }[];
  /** Published products over all its versions. */
  productCount: number;
};

/** Teams grouped across versions, from the category tree (first image / accent found wins). */
export function groupTeams(tree: CategoryNode[]): TeamEntry[] {
  const map = new Map<string, TeamEntry>();
  for (const parent of tree) {
    const version = versionOf(parent.slug);
    if (!version) continue;
    for (const ch of parent.children) {
      const key = teamKey(ch.slug, parent.slug);
      const t =
        map.get(key) ??
        ({ key, nameAr: ch.nameAr, nameEn: ch.nameEn, nameHe: ch.nameHe, imageUrl: null, color: teamColor(key, ch.accentColor), versions: [], productCount: 0 } satisfies TeamEntry);
      t.imageUrl ??= ch.imageUrl;
      if (ch.accentColor && /^#[0-9a-fA-F]{6}$/.test(ch.accentColor)) t.color = ch.accentColor;
      t.versions.push({ slug: ch.slug, version, productCount: ch.productCount });
      t.productCount += ch.productCount;
      map.set(key, t);
    }
  }
  const order = (v: Version) => VERSIONS.indexOf(v);
  for (const t of map.values()) t.versions.sort((a, b) => order(a.version) - order(b.version));
  // Teams in more versions first (the big clubs), then by English name.
  return [...map.values()].sort((a, b) => b.versions.length - a.versions.length || a.nameEn.localeCompare(b.nameEn));
}

/** Version categories present in the tree, in VERSIONS order. */
export function versionNodes(tree: CategoryNode[]): { node: CategoryNode; version: Version }[] {
  return VERSIONS.flatMap((version) => {
    const node = tree.find((c) => c.slug === version.slug);
    return node ? [{ node, version }] : [];
  });
}

/* ───────────── Player attribute ───────────── */

export const PLAYER_ATTR = "player";
export const SIZE_ATTR = "size";

/** "No name" / «بدون اسم» = plain shirt. */
export function isNoName(value: string): boolean {
  const v = value.trim().toLowerCase();
  return v === "no name" || v === "بدون اسم" || v === "noname" || v === "-";
}

/** "Lamine Yamal 10" → { name: "LAMINE YAMAL", number: "10" }; "No name" → null. */
export function parsePlayer(valueEn: string): { name: string; number: string } | null {
  if (!valueEn || isNoName(valueEn)) return null;
  const m = valueEn.trim().match(/^(.*?)[\s#-]*(\d{1,2})$/);
  const name = (m ? m[1] : valueEn).trim();
  return { name: name.toLocaleUpperCase("en"), number: m ? m[2] : "" };
}
