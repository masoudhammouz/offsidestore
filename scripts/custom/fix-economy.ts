/**
 * OFFSIDE — prompt 6, D2: economy / kids data fixes.
 *
 *   npx tsx --conditions=react-server scripts/custom/fix-economy.ts            → dry run (prints the plan, writes nothing)
 *   npx tsx --conditions=react-server scripts/custom/fix-economy.ts --apply    → do it (one transaction)
 *
 * 1. The «نسخة مصر» rows of World-cup-China&Egypt were imported as fan version at 100₪.
 *    They are the ECONOMY PLAYER version at 80₪: move to economy-<team> (created if missing),
 *    price 80, economy name + description, slug …-economy. Variants, stock and stock
 *    movements are untouched (same product rows; only product fields change).
 * 2. The economy category reads «نسخة لاعب اقتصادية» / "Economy player version"; every
 *    economy product's name ends with that label and its description says what it is.
 * 3. Kids: Kids-World-cup-egypt20/5 → kids economy player version; Kids-World-cup-China6 →
 *    kids fan version (names + descriptions; they stay in `kids`).
 *
 * Safe to re-run: every step sets a final value (a second run changes nothing).
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";

const apply = process.argv.includes("--apply");
const P = schema.products;
const C = schema.categories;

/* ───────────── Wording (owner-approved terms from prompt 6) ───────────── */

export const ECONOMY = {
  categoryAr: "نسخة لاعب اقتصادية",
  categoryEn: "Economy player version",
  descAr: "نسخة لاعب اقتصادية: نفس تصميم نسخة اللاعب بسعر أقل، بس القصّة أقرب لنسخة الجمهور — عادية ومريحة، مش ضيّقة على الجسم.",
  descEn: "Economy player version: the player-version design at a lower price, with a cut closer to the fan version — regular and comfortable, not slim.",
};
const KIDS_ECONOMY = {
  suffixAr: "أطفال، نسخة لاعب اقتصادية",
  suffixEn: "Kids, Economy player version",
  descAr: "قميص أطفال – نسخة لاعب اقتصادية: تصميم نسخة اللاعب بسعر أقل، وقصّة مريحة أقرب لنسخة الجمهور. المقاسات حسب العمر.",
  descEn: "Kids' jersey – economy player version: the player-version design at a lower price, with a comfortable cut closer to the fan version. Sized by age.",
};
const KIDS_FAN = {
  suffixAr: "أطفال، نسخة جمهور",
  suffixEn: "Kids, Fan version",
  descAr: "قميص أطفال – نسخة جمهور: قماش ناعم ومريح وقصّة عادية. المقاسات حسب العمر.",
  descEn: "Kids' jersey – fan version: soft, comfortable fabric and a regular fit. Sized by age.",
};

/** The two «نسخة مصر» products → economy. */
const EGYPT_ROWS = [
  {
    from: "morocco-home-wc-fan-egypt",
    to: "morocco-home-wc-economy",
    category: { slug: "economy-morocco", ar: "المغرب", en: "Morocco" },
    nameAr: "المغرب أساسي كأس العالم (أحمر) – نسخة لاعب اقتصادية",
    nameEn: "Morocco Home World Cup (Red) – Economy player version",
  },
  {
    from: "egypt-home-wc-fan",
    to: "egypt-home-wc-economy",
    category: { slug: "economy-egypt", ar: "مصر", en: "Egypt" },
    nameAr: "مصر أساسي كأس العالم (أحمر) – نسخة لاعب اقتصادية",
    nameEn: "Egypt Home World Cup (Red) – Economy player version",
  },
];

/* ───────────── Plan ───────────── */

type Change = { what: string; before: string; after: string };
const plan: Change[] = [];
const note = (what: string, before: unknown, after: unknown) => {
  const b = before == null ? "∅" : String(before);
  const a = after == null ? "∅" : String(after);
  if (b !== a) plan.push({ what, before: b, after: a });
};

/** Economy product name → ends with the economy player version label (owner, prompt 6 follow-up). */
function economyName(name: string, label: string) {
  const parts = name.split(" – ");
  const last = parts[parts.length - 1].trim();
  if (/^(نسخة (لاعب )?اقتصادية|Economy( player)? version)$/i.test(last)) parts.pop();
  return `${parts.join(" – ")} – ${label}`;
}

/** "Spain Home World Cup (Orange) – Kids" / "… – Kids, Fan version" → base + new suffix. */
function withSuffix(name: string, suffix: string) {
  const base = name.split(" – ").filter((part) => !/^(أطفال|Kids)/.test(part.trim())).join(" – ");
  return `${base} – ${suffix}`;
}

async function main() {
  const data = JSON.parse(readFileSync(resolve("data/offside-opening-stock.json"), "utf8")) as { products: { slug: string; source: string }[] };
  const source = new Map(data.products.map((p) => [p.slug, p.source]));
  const sourceOf = (slug: string) => source.get(slug) ?? source.get(EGYPT_ROWS.find((r) => r.to === slug)?.from ?? "") ?? "";

  await db.transaction(async (tx) => {
    const economy = await tx.query.categories.findFirst({ where: eq(C.slug, "economy") });
    if (!economy) throw new Error("category `economy` not found");

    // 2a. economy category name
    note(`category economy: nameAr`, economy.nameAr, ECONOMY.categoryAr);
    note(`category economy: nameEn`, economy.nameEn, ECONOMY.categoryEn);
    if (apply) await tx.update(C).set({ nameAr: ECONOMY.categoryAr, nameEn: ECONOMY.categoryEn, updatedAt: new Date() }).where(eq(C.id, economy.id));

    // 1. the two «نسخة مصر» products
    const siblings = await tx.select({ sort: C.sortOrder }).from(C).where(eq(C.parentId, economy.id));
    let nextSort = siblings.reduce((m, s) => Math.max(m, s.sort + 1), 0);
    for (const r of EGYPT_ROWS) {
      const p = (await tx.query.products.findFirst({ where: eq(P.slug, r.from) })) ?? (await tx.query.products.findFirst({ where: eq(P.slug, r.to) }));
      if (!p) throw new Error(`product ${r.from} / ${r.to} not found`);
      const clash = await tx.query.products.findFirst({ where: eq(P.slug, r.to), columns: { id: true } });
      if (clash && clash.id !== p.id) throw new Error(`slug ${r.to} already used by product #${clash.id}`);

      let cat = await tx.query.categories.findFirst({ where: eq(C.slug, r.category.slug) });
      if (!cat) {
        plan.push({ what: `category ${r.category.slug}`, before: "(missing)", after: `create «${r.category.ar}» / ${r.category.en} under economy, sort ${nextSort}` });
        if (apply) {
          [cat] = await tx
            .insert(C)
            .values({ slug: r.category.slug, nameAr: r.category.ar, nameEn: r.category.en, parentId: economy.id, sortOrder: nextSort, isActive: true })
            .returning();
        }
        nextSort++;
      }
      const oldCat = await tx.query.categories.findFirst({ where: eq(C.id, p.categoryId ?? 0), columns: { slug: true } });
      const tag = `#${p.id} ${r.from}`;
      note(`${tag}: slug`, p.slug, r.to);
      note(`${tag}: category`, oldCat?.slug, r.category.slug);
      note(`${tag}: price`, p.price, "80.00");
      note(`${tag}: nameAr`, p.nameAr, r.nameAr);
      note(`${tag}: nameEn`, p.nameEn, r.nameEn);
      note(`${tag}: descriptionAr`, p.descriptionAr, ECONOMY.descAr);
      note(`${tag}: descriptionEn`, p.descriptionEn, ECONOMY.descEn);
      if (apply && cat) {
        await tx
          .update(P)
          .set({ slug: r.to, categoryId: cat.id, price: "80.00", nameAr: r.nameAr, nameEn: r.nameEn, descriptionAr: ECONOMY.descAr, descriptionEn: ECONOMY.descEn, updatedAt: new Date() })
          .where(eq(P.id, p.id));
      }
      const [{ moves, stock }] = await tx
        .select({
          moves: sql<number>`(select count(*)::int from ${schema.stockMovements} m join ${schema.productVariants} v on v.id = m.variant_id where v.product_id = ${p.id})`,
          stock: sql<number>`(select coalesce(sum(stock_quantity), 0)::int from ${schema.productVariants} where product_id = ${p.id})`,
        })
        .from(P)
        .where(eq(P.id, p.id));
      plan.push({ what: `${tag}: variants / stock / movements`, before: "kept", after: `kept: same product id, stock ${stock}, ${moves} stock movements` });
    }

    // 2b. every economy product's description
    const ecoCats = await tx.select({ id: C.id }).from(C).where(eq(C.parentId, economy.id));
    const ecoIds = [economy.id, ...ecoCats.map((c) => c.id)];
    const ecoProducts = await tx.select().from(P).where(inArray(P.categoryId, ecoIds));
    for (const p of ecoProducts) {
      if (EGYPT_ROWS.some((r) => r.to === p.slug || r.from === p.slug)) continue;
      const nameAr = economyName(p.nameAr, ECONOMY.categoryAr);
      const nameEn = economyName(p.nameEn, ECONOMY.categoryEn);
      note(`#${p.id} ${p.slug}: nameAr`, p.nameAr, nameAr);
      note(`#${p.id} ${p.slug}: nameEn`, p.nameEn, nameEn);
      note(`#${p.id} ${p.slug}: descriptionAr`, p.descriptionAr, ECONOMY.descAr);
      note(`#${p.id} ${p.slug}: descriptionEn`, p.descriptionEn, ECONOMY.descEn);
      if (apply) await tx.update(P).set({ nameAr, nameEn, descriptionAr: ECONOMY.descAr, descriptionEn: ECONOMY.descEn, updatedAt: new Date() }).where(eq(P.id, p.id));
    }

    // 3. kids
    const kids = await tx.query.categories.findFirst({ where: eq(C.slug, "kids") });
    const kidsProducts = kids ? await tx.select().from(P).where(and(eq(P.categoryId, kids.id))) : [];
    for (const p of kidsProducts) {
      const src = sourceOf(p.slug);
      const kind = src === "Kids-World-cup-egypt20/5" ? KIDS_ECONOMY : src === "Kids-World-cup-China6" ? KIDS_FAN : null;
      if (!kind) {
        plan.push({ what: `#${p.id} ${p.slug}`, before: `source ${src || "?"}`, after: "SKIPPED (unknown kids sheet)" });
        continue;
      }
      const nameAr = withSuffix(p.nameAr, kind.suffixAr);
      const nameEn = withSuffix(p.nameEn, kind.suffixEn);
      note(`#${p.id} ${p.slug}: nameAr`, p.nameAr, nameAr);
      note(`#${p.id} ${p.slug}: nameEn`, p.nameEn, nameEn);
      note(`#${p.id} ${p.slug}: descriptionAr`, p.descriptionAr, kind.descAr);
      note(`#${p.id} ${p.slug}: descriptionEn`, p.descriptionEn, kind.descEn);
      if (apply) await tx.update(P).set({ nameAr, nameEn, descriptionAr: kind.descAr, descriptionEn: kind.descEn, updatedAt: new Date() }).where(eq(P.id, p.id));
    }
  });

  console.log(apply ? "APPLIED:" : "DRY RUN — nothing written. Changes that --apply would make:");
  for (const c of plan) console.log(`- ${c.what}\n    before: ${c.before}\n    after:  ${c.after}`);
  console.log(`\n${plan.length} changes.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
