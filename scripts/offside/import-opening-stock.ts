/**
 * OFFSIDE — import the opening stock as DRAFT products (no purchases, no cost).
 *
 *   npm run import:offside -- --dry-run   → print the plan, write nothing
 *   npm run import:offside                → do it
 *
 * Reads data/offside-opening-stock.json and:
 *   1. creates the "player" attribute + its values (NONAME first);
 *   2. adds missing sizes to the existing "size" attribute (adults S…3XL, then kids 8…28);
 *   3. creates categories by slug, hidden (existing ones are left untouched; size charts empty);
 *   4. creates every product as a draft with the full player × size variant grid;
 *   5. adds the opening stock through moveStock() ("adjustment");
 *   6. links a generic placeholder image per product type (uploaded once to Cloudinary).
 *
 * Safe to re-run: a product whose slug already exists is skipped entirely,
 * so quantities are never doubled. Each product is written in its own transaction.
 *
 * Runs with `tsx --conditions=react-server` so the real server-only moveStock()
 * from src/lib/inventory.ts can be imported.
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { eq, inArray, sql } from "drizzle-orm";
import sharp from "sharp";
import { db, schema } from "@/db";
import { moveStock } from "@/lib/inventory";

/* ───────────── Input ───────────── */

type Named = { code: string; ar: string; en: string };
type Product = {
  slug: string;
  category: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  price: number;
  sizes: string[];
  /** For information only — not stored. */
  source: string;
  /** player code → size → quantity */
  stock: Record<string, Record<string, number>>;
};
type DataFile = {
  playerAttribute: Named;
  players: Named[];
  sizes: string[];
  categories: { slug: string; ar: string; en: string; parent?: string; sort: number }[];
  products: Product[];
};

const DATA_FILE = resolve("data/offside-opening-stock.json");
const NOTE = "رصيد أولي – استيراد OFFSIDE";
const NO_IMAGE_SOURCE = "Egypt8/1";
const EXPECTED = { total: 760, byPrice: { 120: 367, 100: 104, 80: 289 } as Record<number, number> };

const dryRun = process.argv.includes("--dry-run");
const money = (n: number) => n.toFixed(2);
const sumStock = (p: Product) =>
  Object.values(p.stock).reduce((s, bySize) => s + Object.values(bySize).reduce((a, b) => a + b, 0), 0);

function validate(d: DataFile) {
  const errors: string[] = [];
  const players = new Set(d.players.map((p) => p.code));
  const cats = new Set(d.categories.map((c) => c.slug));
  const sizes = new Set(d.sizes);
  for (const c of d.categories) if (c.parent && !cats.has(c.parent)) errors.push(`category ${c.slug}: unknown parent ${c.parent}`);
  const slugs = new Set<string>();
  for (const p of d.products) {
    if (slugs.has(p.slug)) errors.push(`${p.slug}: duplicate slug`);
    slugs.add(p.slug);
    if (!cats.has(p.category)) errors.push(`${p.slug}: unknown category ${p.category}`);
    if (!(p.price > 0)) errors.push(`${p.slug}: bad price ${p.price}`);
    for (const s of p.sizes) if (!sizes.has(s)) errors.push(`${p.slug}: size ${s} not in "sizes"`);
    for (const [player, bySize] of Object.entries(p.stock)) {
      if (!players.has(player)) errors.push(`${p.slug}: unknown player ${player}`);
      for (const [size, qty] of Object.entries(bySize)) {
        if (!p.sizes.includes(size)) errors.push(`${p.slug}/${player}: size ${size} not in product sizes [${p.sizes}]`);
        if (!Number.isInteger(qty) || qty < 0) errors.push(`${p.slug}/${player}/${size}: bad quantity ${qty}`);
      }
    }
  }
  if (errors.length) throw new Error("Invalid data file:\n  " + errors.join("\n  "));
}

/* ───────────── SKU ───────────── */

/** "barcelona-home-24-25-player" → "BARHOM2425PLA" (first 3 letters of each word, numbers kept). */
const shortSlug = (slug: string) =>
  slug
    .split("-")
    .map((w) => (/^\d+$/.test(w) ? w : w.slice(0, 3)))
    .join("")
    .toUpperCase();

function skuPrefixes(products: Product[]) {
  const short = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const p of products) counts.set(shortSlug(p.slug), (counts.get(shortSlug(p.slug)) ?? 0) + 1);
  for (const p of products) {
    const s = shortSlug(p.slug);
    short.set(p.slug, counts.get(s)! > 1 ? p.slug.replace(/-/g, "").toUpperCase() : s);
  }
  return short;
}

/* ───────────── Placeholder images ───────────── */

type Kind = "player" | "fan" | "economy" | "kids" | "tracks";
const KIND_OF_ROOT: Record<string, Kind> = {
  "player-version": "player",
  "fan-version": "fan",
  economy: "economy",
  kids: "kids",
  tracks: "tracks",
};
const KIND_COLORS: Record<Kind, { bg: string; shirt: string; trim: string }> = {
  player: { bg: "#EEF1F7", shirt: "#1F3A93", trim: "#F2C230" },
  fan: { bg: "#EEF6F0", shirt: "#1E8449", trim: "#FFFFFF" },
  economy: { bg: "#F6F1EA", shirt: "#C0392B", trim: "#FFFFFF" },
  kids: { bg: "#F4EEF7", shirt: "#8E44AD", trim: "#F7DC6F" },
  tracks: { bg: "#ECEDEE", shirt: "#2C2F33", trim: "#9AA0A6" },
};

/** Generic football shirt silhouette — no crest, club name or brand. */
function placeholderSvg(kind: Kind) {
  const c = KIND_COLORS[kind];
  const longSleeves = kind === "tracks";
  const body = longSleeves
    ? // jacket: long sleeves, front zip
      `M380 250 L300 280 L170 360 L120 760 L210 780 L250 470 L260 1010 L740 1010 L750 470 L790 780 L880 760 L830 360 L700 280 L620 250 Q500 330 380 250 Z`
    : `M380 250 L300 280 L150 380 L210 540 L265 510 L265 1010 L735 1010 L735 510 L790 540 L850 380 L700 280 L620 250 Q500 330 380 250 Z`;
  const extra = longSleeves
    ? `<line x1="500" y1="300" x2="500" y2="1010" stroke="${c.trim}" stroke-width="8"/>`
    : `<path d="M150 380 L210 540" stroke="${c.trim}" stroke-width="14"/><path d="M850 380 L790 540" stroke="${c.trim}" stroke-width="14"/>
       <rect x="265" y="980" width="470" height="30" fill="${c.trim}" opacity=".6"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1250" viewBox="0 0 1000 1250">
  <rect width="1000" height="1250" fill="${c.bg}"/>
  <path d="${body}" fill="${c.shirt}" stroke="${c.trim}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M380 250 Q500 330 620 250" fill="none" stroke="${c.trim}" stroke-width="18" stroke-linecap="round"/>
  ${extra}
  <text x="500" y="1120" text-anchor="middle" font-family="Tahoma, Arial, sans-serif" font-size="44" fill="#6B7280">صورة مؤقتة</text>
  <text x="500" y="1175" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" fill="#9CA3AF">Placeholder</text>
</svg>`;
}

const cloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Signed upload (same signing scheme as src/lib/cloudinary.ts). Fixed public_id → uploading again reuses the file. */
async function uploadPlaceholder(kind: Kind): Promise<string> {
  const jpg = await sharp(Buffer.from(placeholderSvg(kind))).jpeg({ quality: 85 }).toBuffer();
  const params: Record<string, string> = {
    folder: "offside/placeholders",
    overwrite: "false",
    public_id: kind,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("api_key", process.env.CLOUDINARY_API_KEY!);
  form.append("signature", createHash("sha1").update(toSign + process.env.CLOUDINARY_API_SECRET).digest("hex"));
  form.append("file", new Blob([new Uint8Array(jpg)], { type: "image/jpeg" }), `${kind}.jpg`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: form,
  });
  const json = (await res.json()) as { secure_url?: string; error?: { message: string } };
  if (!res.ok || !json.secure_url) throw new Error(`Cloudinary upload failed (${kind}): ${json.error?.message ?? res.status}`);
  return json.secure_url;
}

/* ───────────── Step 1–3: attributes + categories ───────────── */

/** Returns code → value id for players and size → value id (ids are 0 for values not yet created in dry-run). */
async function setupReferenceData(d: DataFile) {
  const log: string[] = [];
  const result = await db.transaction(async (tx) => {
    // Player attribute
    let player = await tx.query.attributes.findFirst({ where: eq(schema.attributes.code, d.playerAttribute.code) });
    if (!player) {
      log.push(`create attribute "${d.playerAttribute.code}" (${d.playerAttribute.ar} / ${d.playerAttribute.en})`);
      if (!dryRun) {
        [player] = await tx
          .insert(schema.attributes)
          .values({ code: d.playerAttribute.code, nameAr: d.playerAttribute.ar, nameEn: d.playerAttribute.en, type: "select", sortOrder: 0 })
          .returning();
      }
    }
    const playerIds = new Map<string, number>();
    const existingPlayers = player
      ? await tx.query.attributeValues.findMany({ where: eq(schema.attributeValues.attributeId, player.id) })
      : [];
    // NONAME first, then the file order.
    const ordered = [...d.players.filter((p) => p.code === "NONAME"), ...d.players.filter((p) => p.code !== "NONAME")];
    let nextSort = existingPlayers.reduce((m, v) => Math.max(m, v.sortOrder + 1), 0);
    let playersCreated = 0;
    for (const [i, p] of ordered.entries()) {
      const found = existingPlayers.find((v) => v.valueEn.trim().toLowerCase() === p.en.trim().toLowerCase());
      if (found) {
        playerIds.set(p.code, found.id);
        continue;
      }
      playersCreated++;
      if (dryRun) {
        playerIds.set(p.code, 0);
        continue;
      }
      const [row] = await tx
        .insert(schema.attributeValues)
        .values({ attributeId: player!.id, valueAr: p.ar, valueEn: p.en, sortOrder: existingPlayers.length ? nextSort++ : i })
        .returning({ id: schema.attributeValues.id });
      playerIds.set(p.code, row.id);
    }
    log.push(`player values: ${playersCreated} new, ${d.players.length - playersCreated} existing`);

    // Sizes — append missing ones after the current last size, in file order.
    const sizeAttr = await tx.query.attributes.findFirst({ where: eq(schema.attributes.code, "size") });
    if (!sizeAttr) throw new Error(`Attribute "size" not found — run "npm run setup" first.`);
    const existingSizes = await tx.query.attributeValues.findMany({ where: eq(schema.attributeValues.attributeId, sizeAttr.id) });
    let sizeSort = existingSizes.reduce((m, v) => Math.max(m, v.sortOrder + 1), 0);
    const sizeIds = new Map<string, number>();
    const newSizes: string[] = [];
    for (const s of d.sizes) {
      const found = existingSizes.find((v) => v.valueEn.trim().toLowerCase() === s.toLowerCase());
      if (found) {
        sizeIds.set(s, found.id);
        continue;
      }
      newSizes.push(s);
      if (dryRun) {
        sizeIds.set(s, 0);
        continue;
      }
      const [row] = await tx
        .insert(schema.attributeValues)
        .values({ attributeId: sizeAttr.id, valueAr: s, valueEn: s, sortOrder: sizeSort++ })
        .returning({ id: schema.attributeValues.id });
      sizeIds.set(s, row.id);
    }
    log.push(`sizes: ${newSizes.length ? `add ${newSizes.join(", ")}` : "all present"}`);

    // Categories — parents first; existing slugs are ignored.
    const cats = [...d.categories].sort((a, b) => Number(!!a.parent) - Number(!!b.parent));
    const existingCats = await tx.query.categories.findMany({
      where: inArray(schema.categories.slug, cats.map((c) => c.slug)),
    });
    const catIds = new Map<string, number>(existingCats.map((c) => [c.slug, c.id]));
    let catsCreated = 0;
    for (const c of cats) {
      if (catIds.has(c.slug)) continue;
      catsCreated++;
      if (dryRun) {
        catIds.set(c.slug, 0);
        continue;
      }
      const [row] = await tx
        .insert(schema.categories)
        .values({
          slug: c.slug,
          nameAr: c.ar,
          nameEn: c.en,
          sortOrder: c.sort,
          isActive: false, // hidden until a product in it is published
          parentId: c.parent ? catIds.get(c.parent)! : null,
        })
        .returning({ id: schema.categories.id });
      catIds.set(c.slug, row.id);
    }
    log.push(`categories: ${catsCreated} new, ${cats.length - catsCreated} existing`);
    return { playerIds, sizeIds, catIds };
  });
  return { ...result, log };
}

/* ───────────── Step 4–6: products ───────────── */

type ProductResult = { slug: string; price: number; status: "created" | "skipped"; variants: number; pieces: number; image: string };

async function importProduct(
  p: Product,
  ctx: {
    prefix: string;
    playerIds: Map<string, number>;
    sizeIds: Map<string, number>;
    catIds: Map<string, number>;
    imageUrl: string | null;
  },
): Promise<ProductResult> {
  const base = { slug: p.slug, price: p.price };
  const existing = await db.query.products.findFirst({ where: eq(schema.products.slug, p.slug), columns: { id: true } });
  if (existing) return { ...base, status: "skipped", variants: 0, pieces: 0, image: "-" };

  const players = Object.keys(p.stock);
  const grid = players.flatMap((player) =>
    p.sizes.map((size) => ({ player, size, qty: p.stock[player][size] ?? 0, sku: `OFS-${ctx.prefix}-${player}-${size}` })),
  );
  const pieces = grid.reduce((s, g) => s + g.qty, 0);
  const image = ctx.imageUrl ? "placeholder" : p.source === NO_IMAGE_SOURCE ? "none (Egypt8/1)" : "none";

  // SKUs must be globally unique.
  const clash = await db
    .select({ sku: schema.productVariants.sku })
    .from(schema.productVariants)
    .where(inArray(schema.productVariants.sku, grid.map((g) => g.sku)));
  if (clash.length) throw new Error(`${p.slug}: SKU already used: ${clash.map((c) => c.sku).join(", ")}`);

  if (dryRun) return { ...base, status: "created", variants: grid.length, pieces, image };

  let added = 0;
  await db.transaction(async (tx) => {
    const [prod] = await tx
      .insert(schema.products)
      .values({
        slug: p.slug,
        nameAr: p.nameAr,
        nameEn: p.nameEn,
        descriptionAr: p.descriptionAr ?? null,
        descriptionEn: p.descriptionEn ?? null,
        categoryId: ctx.catIds.get(p.category)!,
        price: money(p.price),
        costPrice: null,
        status: "draft",
      })
      .returning({ id: schema.products.id });

    if (ctx.imageUrl) {
      await tx.insert(schema.productImages).values({ productId: prod.id, url: ctx.imageUrl, altAr: p.nameAr, altEn: p.nameEn, sortOrder: 0 });
    }

    for (const g of grid) {
      const [v] = await tx
        .insert(schema.productVariants)
        .values({ productId: prod.id, sku: g.sku, stockQuantity: 0 })
        .returning({ id: schema.productVariants.id });
      await tx.insert(schema.variantAttributeValues).values([
        { variantId: v.id, attributeValueId: ctx.playerIds.get(g.player)! },
        { variantId: v.id, attributeValueId: ctx.sizeIds.get(g.size)! },
      ]);
      if (g.qty > 0) {
        await moveStock(tx, { variantId: v.id, delta: g.qty, type: "adjustment", note: NOTE });
        added += g.qty;
      }
    }
  });
  return { ...base, status: "created", variants: grid.length, pieces: added, image };
}

/* ───────────── Main ───────────── */

async function main() {
  const d = JSON.parse(readFileSync(DATA_FILE, "utf8")) as DataFile;
  validate(d);
  console.log(dryRun ? "→ DRY RUN — nothing will be written.\n" : "→ Importing OFFSIDE opening stock…\n");

  const { playerIds, sizeIds, catIds, log } = await setupReferenceData(d);
  for (const l of log) console.log(`  ${l}`);

  // Which products are new?
  const existing = await db.query.products.findMany({
    where: inArray(schema.products.slug, d.products.map((p) => p.slug)),
    columns: { id: true, slug: true },
  });
  const existingSlugs = new Set(existing.map((e) => e.slug));
  const toCreate = d.products.filter((p) => !existingSlugs.has(p.slug));

  // Placeholder images — all 5 kinds, uploaded once, whenever a new product needs one.
  const catBySlug = new Map(d.categories.map((c) => [c.slug, c]));
  const kindOf = (p: Product): Kind => {
    let c = catBySlug.get(p.category)!;
    while (c.parent) c = catBySlug.get(c.parent)!;
    const k = KIND_OF_ROOT[c.slug];
    if (!k) throw new Error(`${p.slug}: no placeholder kind for root category ${c.slug}`);
    return k;
  };
  const needsImages = toCreate.some((p) => p.source !== NO_IMAGE_SOURCE);
  const neededKinds = new Set<Kind>(needsImages ? (Object.keys(KIND_COLORS) as Kind[]) : []);
  const images = new Map<Kind, string>();
  if (neededKinds.size) {
    if (!cloudinaryConfigured()) {
      console.warn("  ⚠ Cloudinary is not configured in .env — products will be created WITHOUT images.");
    } else if (dryRun) {
      console.log(`  placeholders: would upload ${[...neededKinds].join(", ")} to offside/placeholders`);
      for (const k of neededKinds) images.set(k, "(dry-run)");
    } else {
      for (const k of neededKinds) images.set(k, await uploadPlaceholder(k));
      console.log(`  placeholders uploaded: ${[...images.values()].join("\n                         ")}`);
    }
  }

  const prefixes = skuPrefixes(d.products);
  const results: ProductResult[] = [];
  for (const p of d.products) {
    const imageUrl = p.source === NO_IMAGE_SOURCE ? null : (images.get(kindOf(p)) ?? null);
    const r = await importProduct(p, { prefix: prefixes.get(p.slug)!, playerIds, sizeIds, catIds, imageUrl });
    if (r.status === "skipped") console.log(`  skipped  ${p.slug} (slug already exists)`);
    results.push(r);
  }

  console.log("");
  console.table(results.filter((r) => r.status === "created"));

  // Verification: stock per product = created now (planned) or what's already in the DB.
  const dbStock = new Map<string, number>();
  if (existing.length || !dryRun) {
    const rows = await db
      .select({ slug: schema.products.slug, stock: sql<number>`coalesce(sum(${schema.productVariants.stockQuantity}), 0)::int` })
      .from(schema.products)
      .leftJoin(schema.productVariants, eq(schema.productVariants.productId, schema.products.id))
      .where(inArray(schema.products.slug, d.products.map((p) => p.slug)))
      .groupBy(schema.products.slug);
    for (const r of rows) dbStock.set(r.slug, r.stock);
  }
  const actualOf = (p: Product, r: ProductResult) => (dryRun && r.status === "created" ? r.pieces : (dbStock.get(p.slug) ?? 0));

  const created = results.filter((r) => r.status === "created");
  const byPrice: Record<number, number> = {};
  let total = 0;
  const diffs: { slug: string; expected: number; actual: number; diff: number }[] = [];
  d.products.forEach((p, i) => {
    const actual = actualOf(p, results[i]);
    const expected = sumStock(p);
    total += actual;
    byPrice[p.price] = (byPrice[p.price] ?? 0) + actual;
    if (actual !== expected) diffs.push({ slug: p.slug, expected, actual, diff: actual - expected });
  });

  console.log(`\n${dryRun ? "Plan" : "Report"}:`);
  console.log(`  Products ${dryRun ? "to create" : "created"}: ${created.length} · skipped: ${results.length - created.length}`);
  console.log(`  Variants ${dryRun ? "to create" : "created"}: ${created.reduce((s, r) => s + r.variants, 0)}`);
  console.log(`  Pieces ${dryRun ? "to add" : "added"} now: ${created.reduce((s, r) => s + r.pieces, 0)}`);
  console.log(`  Images: ${created.filter((r) => r.image === "placeholder").length} with placeholder, ${created.filter((r) => r.image !== "placeholder").length} without`);
  console.log(`  Total pieces for all ${d.products.length} products: ${total} (expected ${EXPECTED.total})`);
  for (const price of Object.keys(EXPECTED.byPrice).map(Number).sort((a, b) => b - a)) {
    const ok = (byPrice[price] ?? 0) === EXPECTED.byPrice[price] ? "✓" : "✗";
    console.log(`    ${ok} ${price} ILS: ${byPrice[price] ?? 0} (expected ${EXPECTED.byPrice[price]})`);
  }
  if (total === EXPECTED.total && !diffs.length) console.log("  ✓ Totals match.");
  else {
    console.log("  ✗ Mismatch — per product:");
    console.table(diffs);
  }

  console.log(
    "\nNote: this script runs outside Next.js, so it can't clear the catalog cache (revalidateTag)." +
      "\n      New products are drafts (hidden from the shop). The category menu refreshes within an hour," +
      "\n      or immediately after restarting the server / saving any product in the admin.",
  );
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
