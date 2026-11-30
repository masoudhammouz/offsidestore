/**
 * OFFSIDE — prompt 6, D3: seasons as collections.
 *
 *   npx tsx --conditions=react-server scripts/custom/assign-seasons.ts --dry-run   → table product → season → reason, writes nothing
 *   npx tsx --conditions=react-server scripts/custom/assign-seasons.ts --apply     → create / update the 4 collections and assign
 *
 * (Without a flag it does a dry run.) Needs Base's collections migration
 * (0008_collections) applied before --apply: `npm run setup`.
 *
 * Rules, in order (owner, prompt 6):
 *   1. A season in the slug / name (24-25, 25-26, 26-27, also "24/25") → that season,
 *      even for products that came from a World Cup sheet.
 *   2. National-team World Cup shirt (slug contains "-wc") → World Cup 2026.
 *   3. No season in the name → the meaning of its source sheet (D1):
 *        Player-China5/6 → 24/25 · Player-China1/10, Player-Egypt24/8 → 25/26 · Player-China2627 → 26/27
 *        (World Cup sheets only count through rule 2: a club shirt from one stays UNCLEAR)
 *   4. Anything else (Egypt8/1 is mixed, tracksuits, retro…) → UNCLEAR: listed, not assigned.
 *
 * Re-runnable: collections are upserted by slug; a product's season is replaced
 * (removed from the other three seasons) only when a rule gives it one. UNCLEAR
 * products and other collections are never touched. One transaction.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db, schema } from "@/db";

const apply = process.argv.includes("--apply") && !process.argv.includes("--dry-run");

export const SEASONS = [
  { slug: "season-26-27", nameAr: "موسم 26/27", nameEn: "Season 26/27", sortOrder: 0 },
  { slug: "season-25-26", nameAr: "موسم 25/26", nameEn: "Season 25/26", sortOrder: 1 },
  { slug: "season-24-25", nameAr: "موسم 24/25", nameEn: "Season 24/25", sortOrder: 2 },
  { slug: "world-cup-2026", nameAr: "كأس العالم 2026", nameEn: "World Cup 2026", sortOrder: 3 },
  // Not a season: classic shirts (owner, 2026-11-30). After the seasons.
  { slug: "retro", nameAr: "كلاسيك", nameEn: "Retro", sortOrder: 4 },
] as const;

/** Owner decisions for products the rules can't place (2026-11-30). null = no season. */
const OWNER: Record<string, SeasonSlug | null> = {
  "brazil-retro-ronaldinho-economy": "retro",
  "kids-real-madrid-black": null,
  "real-madrid-track-black": null,
  "barcelona-track-black": null,
};
type SeasonSlug = (typeof SEASONS)[number]["slug"];

const BY_YEARS: Record<string, SeasonSlug> = { "24-25": "season-24-25", "25-26": "season-25-26", "26-27": "season-26-27" };

/** Source sheet → season (D1), for products without a season in the name. Mixed sheets are absent on purpose. */
const BY_SHEET: Record<string, SeasonSlug> = {
  "Player-China5/6": "season-24-25",
  "Player-China1/10": "season-25-26",
  "Player-Egypt24/8": "season-25-26",
  "Player-China2627": "season-26-27",
  // World Cup sheets are NOT here: their national-team shirts match rule 2 (-wc), and a
  // club shirt that came from a World Cup sheet without a season (e.g. the Real Madrid
  // black kids shirt) is not a World Cup shirt → UNCLEAR.
};

/** Slugs renamed after the opening import (D2), so their source sheet can still be found. */
const RENAMED: Record<string, string> = {
  "morocco-home-wc-economy": "morocco-home-wc-fan-egypt",
  "egypt-home-wc-economy": "egypt-home-wc-fan",
};

type Row = { id: number; slug: string; name: string; season: SeasonSlug | null; reason: string };

function decide(p: { slug: string; nameEn: string }, source: string): Pick<Row, "season" | "reason"> {
  if (p.slug in OWNER) return { season: OWNER[p.slug], reason: OWNER[p.slug] ? "owner's decision" : "owner's decision: no season" };
  const years = `${p.slug} ${p.nameEn}`.match(/\b(24|25|26)[-/](25|26|27)\b/);
  if (years && BY_YEARS[`${years[1]}-${years[2]}`]) return { season: BY_YEARS[`${years[1]}-${years[2]}`], reason: `season ${years[1]}/${years[2]} in the name` };
  if (/-wc(-|$)/.test(p.slug)) return { season: "world-cup-2026", reason: "national-team World Cup shirt (-wc)" };
  const sheets = source.split(" + ").map((s) => s.trim()).filter(Boolean);
  const fromSheets = [...new Set(sheets.map((s) => BY_SHEET[s] ?? null))];
  if (sheets.length && fromSheets.length === 1 && fromSheets[0]) return { season: fromSheets[0], reason: `sheet ${source}` };
  const why = source === "Egypt8/1" ? " (mixed sheet)" : /World-cup/.test(source) ? " (World Cup sheet, but not a national-team shirt)" : "";
  return { season: null, reason: `UNCLEAR — no season in the name; sheet ${source || "unknown"}${why}` };
}

async function main() {
  const data = JSON.parse(readFileSync(resolve("data/offside-opening-stock.json"), "utf8")) as { products: { slug: string; source: string }[] };
  const sourceBySlug = new Map(data.products.map((p) => [p.slug, p.source]));

  const products = await db
    .select({ id: schema.products.id, slug: schema.products.slug, nameAr: schema.products.nameAr, nameEn: schema.products.nameEn })
    .from(schema.products)
    .where(ne(schema.products.status, "archived"))
    .orderBy(schema.products.id);

  const rows: Row[] = products.map((p) => {
    const source = sourceBySlug.get(p.slug) ?? sourceBySlug.get(RENAMED[p.slug] ?? "") ?? "";
    return { id: p.id, slug: p.slug, name: p.nameAr, ...decide(p, source) };
  });

  // Table, grouped by season.
  const label = (s: SeasonSlug | null) => (s ? SEASONS.find((x) => x.slug === s)!.nameAr : "—");
  console.log(apply ? "APPLY" : "DRY RUN — nothing written.");
  for (const s of [...SEASONS.map((x) => x.slug), null] as (SeasonSlug | null)[]) {
    const list = rows.filter((r) => r.season === s);
    console.log(`\n## ${s ? `${label(s)} (${s})` : "No season (owner) or UNCLEAR — not assigned"}: ${list.length}`);
    for (const r of list) console.log(`  #${r.id}\t${r.slug}\t${r.reason}`);
  }

  if (!apply) {
    console.log(`\nTotal ${rows.length}: ${rows.filter((r) => r.season).length} assigned, ${rows.filter((r) => !r.season).length} unclear. Run with --apply to write.`);
    process.exit(0);
  }

  await db.transaction(async (tx) => {
    const C = schema.collections;
    const PC = schema.productCollections;
    const ids = new Map<SeasonSlug, number>();
    for (const s of SEASONS) {
      const [row] = await tx
        .insert(C)
        .values({ ...s, isActive: true })
        .onConflictDoUpdate({ target: C.slug, set: { nameAr: s.nameAr, nameEn: s.nameEn, sortOrder: s.sortOrder, isActive: true, updatedAt: new Date() } })
        .returning({ id: C.id });
      ids.set(s.slug, row.id);
    }
    const seasonIds = [...ids.values()];
    for (const r of rows) {
      if (!r.season) {
        // Owner said "no season": make sure it isn't in one (re-runnable). UNCLEAR ones are left alone.
        if (r.reason.startsWith("owner")) await tx.delete(PC).where(and(eq(PC.productId, r.id), inArray(PC.collectionId, seasonIds)));
        continue;
      }
      await tx.delete(PC).where(and(eq(PC.productId, r.id), inArray(PC.collectionId, seasonIds)));
      await tx.insert(PC).values({ productId: r.id, collectionId: ids.get(r.season)! }).onConflictDoNothing();
    }
  });
  console.log(`\nWritten: ${rows.filter((r) => r.season).length} products assigned; ${rows.filter((r) => !r.season).length} unclear left as they are.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
