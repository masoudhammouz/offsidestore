/**
 * OFFSIDE — publish (or un-publish) the products from the opening-stock import.
 *
 *   npm run offside:publish -- --dry-run   → show what would change
 *   npm run offside:publish                → draft → active, saves data/offside-published-<date>.json
 *   npm run offside:unpublish              → back to draft, from the newest offside-published-*.json
 *   npm run offside:unpublish -- data/offside-published-2026-11-28.json [--dry-run]
 *
 * Publish touches ONLY products whose slug is in data/offside-opening-stock.json
 * and whose status is "draft". Products without any image first get the generic
 * placeholder of their type (offside/placeholders on Cloudinary). Nothing else changes.
 *
 * The script can't clear the Next.js cache: afterwards press "Save" on any product
 * in the admin (it calls invalidate("catalog")) so the shop updates immediately.
 */
import "dotenv/config";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { and, eq, inArray, notExists } from "drizzle-orm";
import { db, schema } from "@/db";

type DataFile = {
  categories: { slug: string; parent?: string }[];
  products: { slug: string; category: string }[];
};

const P = schema.products;
const dryRun = process.argv.includes("--dry-run");
const unpublish = process.argv.includes("--unpublish");
const EXPECTED_COUNT = 74;
const KIND_OF_ROOT: Record<string, string> = {
  "player-version": "player",
  "fan-version": "fan",
  economy: "economy",
  kids: "kids",
  tracks: "tracks",
};

const data = JSON.parse(readFileSync(resolve("data/offside-opening-stock.json"), "utf8")) as DataFile;
const today = new Date().toISOString().slice(0, 10);

function placeholderKind(slug: string) {
  const cats = new Map(data.categories.map((c) => [c.slug, c]));
  const prod = data.products.find((p) => p.slug === slug)!;
  let c = cats.get(prod.category)!;
  while (c.parent) c = cats.get(c.parent)!;
  return KIND_OF_ROOT[c.slug];
}

async function placeholderUrl(kind: string) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloud) throw new Error("CLOUDINARY_CLOUD_NAME missing in .env");
  const url = `https://res.cloudinary.com/${cloud}/image/upload/offside/placeholders/${kind}.jpg`;
  const res = await fetch(url, { method: "HEAD" });
  if (!res.ok) throw new Error(`Placeholder not found on Cloudinary: ${url} (${res.status})`);
  return url;
}

async function publish() {
  const slugs = data.products.map((p) => p.slug);
  const drafts = await db.query.products.findMany({
    where: and(eq(P.status, "draft"), inArray(P.slug, slugs)),
    columns: { id: true, slug: true, nameAr: true, nameEn: true },
  });
  const allDrafts = await db.$count(P, eq(P.status, "draft"));
  const noImage = await db
    .select({ id: P.id, slug: P.slug, nameAr: P.nameAr, nameEn: P.nameEn })
    .from(P)
    .where(
      and(
        eq(P.status, "draft"),
        inArray(P.slug, slugs),
        notExists(db.select().from(schema.productImages).where(eq(schema.productImages.productId, P.id))),
      ),
    );

  console.log(`Drafts in DB: ${allDrafts} · from the OFFSIDE import: ${drafts.length} · without image: ${noImage.length}`);
  if (drafts.length !== EXPECTED_COUNT || allDrafts !== EXPECTED_COUNT) {
    throw new Error(`Expected exactly ${EXPECTED_COUNT} imported drafts — stopping, nothing changed.`);
  }

  const images = noImage.map((p) => ({ ...p, kind: placeholderKind(p.slug) }));
  const urls = new Map<string, string>();
  for (const kind of new Set(images.map((i) => i.kind))) urls.set(kind, await placeholderUrl(kind));
  for (const i of images) console.log(`  image ← ${i.kind.padEnd(8)} ${i.slug}`);

  if (dryRun) {
    console.log(`DRY RUN — would publish ${drafts.length} products. Nothing written.`);
    return;
  }

  await db.transaction(async (tx) => {
    for (const i of images) {
      await tx.insert(schema.productImages).values({ productId: i.id, url: urls.get(i.kind)!, altAr: i.nameAr, altEn: i.nameEn, sortOrder: 0 });
    }
    await tx
      .update(P)
      .set({ status: "active", updatedAt: new Date() })
      .where(and(eq(P.status, "draft"), inArray(P.id, drafts.map((d) => d.id))));
  });

  const file = `data/offside-published-${today}.json`;
  writeFileSync(file, JSON.stringify({ publishedAt: new Date().toISOString(), slugs: drafts.map((d) => d.slug) }, null, 2) + "\n");
  console.log(`Published ${drafts.length} products. List saved to ${file}`);
}

async function unpublishFromFile() {
  const arg = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const file =
    arg ??
    readdirSync("data")
      .filter((f) => /^offside-published-\d{4}-\d{2}-\d{2}\.json$/.test(f))
      .sort()
      .map((f) => `data/${f}`)
      .pop();
  if (!file) throw new Error("No data/offside-published-*.json found.");
  const { slugs } = JSON.parse(readFileSync(resolve(file), "utf8")) as { slugs: string[] };
  const active = await db.query.products.findMany({
    where: and(eq(P.status, "active"), inArray(P.slug, slugs)),
    columns: { id: true },
  });
  console.log(`${file}: ${slugs.length} slugs · currently active: ${active.length}`);
  if (dryRun) {
    console.log("DRY RUN — nothing written.");
    return;
  }
  if (active.length) {
    await db.update(P).set({ status: "draft", updatedAt: new Date() }).where(inArray(P.id, active.map((a) => a.id)));
  }
  console.log(`Back to draft: ${active.length} products (placeholder images kept).`);
}

(unpublish ? unpublishFromFile() : publish())
  .then(() =>
    console.log('\nNext: in the admin, open any product and press "Save" — that clears the catalog cache so the shop updates now.'),
  )
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
