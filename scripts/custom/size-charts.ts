/**
 * OFFSIDE — prompt 7, part 2: size charts for the size assistant.
 *
 *   npx tsx --conditions=react-server scripts/custom/size-charts.ts --dry-run   → plan + coverage, writes nothing
 *   npx tsx --conditions=react-server scripts/custom/size-charts.ts --apply --force   → write (one transaction)
 *
 * APPLIED ON 2026-11-30. From now on the charts are edited in admin (category →
 * "Size chart & size assistant", product → "Product size chart"). Writing again
 * would OVERWRITE those edits for every target below, so --apply alone refuses
 * with a warning; --apply --force writes anyway.
 *
 * (Without a flag it does a dry run.) Writing needs Base migration 0010 (products.size_chart): `npm run setup`.
 *
 *   A  player-version (parent category)            slim, height + weight   (supplier chart; weights = owner's estimate)
 *   B  fan-version + economy (parent categories)   regular, height + weight
 *   C  kids products with sizes 16–28 (China)      height only (+ age)     per-product chart
 *   D  kids products with sizes  8–18 (Egypt)      height only (+ age)     per-product chart
 *   kids category itself, tracksuits: no chart (the assistant stays hidden there).
 *
 * The store says "XXL" where the supplier chart says "2XL". 3XL in A is the owner's
 * extrapolation. Re-runnable: each target gets exactly this chart (fine-tune later
 * in admin — but re-running overwrites those edits for the targets listed here).
 */
import "dotenv/config";
import { and, eq, inArray, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SizeChart } from "@/db/schema";

const wantsApply = process.argv.includes("--apply") && !process.argv.includes("--dry-run");
const force = process.argv.includes("--force");
const apply = wantsApply && force;
const OVERWRITE_WARNING = [
  "",
  "  ⚠  These charts were applied on 2026-11-30 and may have been edited in admin since.",
  "     Writing again replaces the player-version, fan-version and economy charts and the",
  "     kids product charts with the values in this file — admin edits would be lost.",
].join("\n");

type R = [size: string, values: Record<string, number>, h: [number, number], w: [number, number] | null, age?: string];
const rows = (list: R[]): SizeChart["rows"] =>
  list.map(([size, values, h, w, age]) => ({ size, values, heightMin: h[0], heightMax: h[1], weightMin: w?.[0] ?? null, weightMax: w?.[1] ?? null, ...(age ? { age } : {}) }));

const LENGTH = { key: "length", labelAr: "الطول", labelEn: "Length" };
const CHEST = { key: "chest", labelAr: "الصدر", labelEn: "Chest" };
const HALF_CHEST = { key: "halfChest", labelAr: "نصف الصدر", labelEn: "½ Chest" };

export const CHARTS: Record<"A" | "B" | "C" | "D", { title: string; chart: SizeChart }> = {
  A: {
    title: "Player version (slim)",
    chart: {
      columns: [LENGTH, CHEST],
      rows: rows([
        ["S", { length: 69, chest: 100 }, [165, 170], [55, 63]],
        ["M", { length: 73, chest: 106 }, [170, 175], [63, 71]],
        ["L", { length: 76, chest: 112 }, [175, 180], [71, 79]],
        ["XL", { length: 79, chest: 118 }, [180, 185], [79, 87]],
        ["XXL", { length: 81, chest: 124 }, [185, 190], [87, 95]],
        ["3XL", { length: 83, chest: 130 }, [190, 195], [95, 105]], // est.
      ]),
      noteAr: "نسخة اللاعب ضيقة على الجسم. إذا بتحبها مريحة خذ مقاس أكبر",
      noteEn: "Player version is slim fit. Size up for a relaxed fit.",
    },
  },
  B: {
    title: "Fan + economy player version (regular)",
    chart: {
      columns: [LENGTH, CHEST],
      rows: rows([
        ["S", { length: 70, chest: 104 }, [160, 170], [52, 63]],
        ["M", { length: 72, chest: 110 }, [168, 176], [62, 72]],
        ["L", { length: 74, chest: 116 }, [174, 182], [71, 82]],
        ["XL", { length: 76, chest: 122 }, [180, 188], [81, 92]],
        ["XXL", { length: 78, chest: 128 }, [185, 193], [91, 102]],
        ["3XL", { length: 80, chest: 134 }, [188, 198], [101, 115]],
      ]),
      noteAr: "قصّة عادية ومريحة",
      noteEn: "Regular, comfortable fit.",
    },
  },
  C: {
    title: "Kids, China (16–28), height only",
    chart: {
      columns: [LENGTH, HALF_CHEST],
      rows: rows([
        ["16", { length: 43, halfChest: 32 }, [95, 105], null, "2–3"],
        ["18", { length: 47, halfChest: 34 }, [105, 115], null, "3–4"],
        ["20", { length: 50, halfChest: 36 }, [115, 125], null, "4–5"],
        ["22", { length: 53, halfChest: 38 }, [125, 135], null, "6–7"],
        ["24", { length: 56, halfChest: 40 }, [135, 145], null, "8–9"],
        ["26", { length: 58, halfChest: 42 }, [145, 155], null, "10–11"],
        ["28", { length: 61, halfChest: 44 }, [155, 165], null, "12–13"],
      ]),
      noteAr: "القياس يدوي، فرق 1–2 سم طبيعي",
      noteEn: "Measured by hand; a 1–2 cm difference is normal.",
    },
  },
  D: {
    title: "Kids, Egypt (8–18), height only",
    chart: {
      columns: [],
      rows: rows([
        ["8", {}, [122, 130], null, "7–8"],
        ["10", {}, [130, 140], null, "9–10"],
        ["12", {}, [140, 150], null, "11–12"],
        ["14", {}, [150, 158], null, "13"],
        ["16", {}, [158, 165], null, "14–15"],
        ["18", {}, [165, 172], null, "16"],
      ]),
    },
  },
};

const ON_CATEGORY: Record<string, keyof typeof CHARTS> = { "player-version": "A", "fan-version": "B", economy: "B" };
const CHINA_KIDS = new Set(["16", "18", "20", "22", "24", "26", "28"]);
const EGYPT_KIDS = new Set(["8", "10", "12", "14", "16", "18"]);

async function main() {
  const C = schema.categories;
  const P = schema.products;
  const cats = await db.select({ id: C.id, slug: C.slug, parentId: C.parentId, hasChart: sql<boolean>`${C.sizeChart} is not null` }).from(C);
  const bySlug = new Map(cats.map((c) => [c.slug, c]));
  const byId = new Map(cats.map((c) => [c.id, c]));
  const sizes = await db.execute<{ product_id: number; slug: string; category_id: number; status: string; sizes: string[] }>(sql`
    select p.id product_id, p.slug, p.category_id, p.status,
      coalesce(array_agg(distinct av.value_en) filter (where a.code = 'size'), '{}') sizes
    from ${P} p
    left join ${schema.productVariants} v on v.product_id = p.id and v.is_active
    left join ${schema.variantAttributeValues} vav on vav.variant_id = v.id
    left join ${schema.attributeValues} av on av.id = vav.attribute_value_id
    left join ${schema.attributes} a on a.id = av.attribute_id
    group by p.id order by p.id`);

  const plan: string[] = [];
  const warn: string[] = [];
  // 1. category charts
  for (const [slug, key] of Object.entries(ON_CATEGORY)) {
    if (!bySlug.get(slug)) warn.push(`category ${slug} not found`);
    else plan.push(`category ${slug} ← chart ${key} (${CHARTS[key].title}), ${CHARTS[key].chart.rows.length} rows`);
  }
  // Team sub-categories with their own chart would override the parent's.
  for (const c of cats) if (c.hasChart && c.parentId && ON_CATEGORY[byId.get(c.parentId)?.slug ?? ""]) warn.push(`sub-category ${c.slug} has its own chart — it overrides the parent's`);
  for (const s of ["kids", "tracks"]) if (bySlug.get(s)?.hasChart) warn.push(`category ${s} has a chart — the spec says none (not changed by this script)`);

  // 2. kids per-product charts
  const kidsId = bySlug.get("kids")?.id;
  const perProduct: { id: number; slug: string; key: "C" | "D" }[] = [];
  for (const r of sizes.rows.filter((x) => x.category_id === kidsId)) {
    const s = r.sizes;
    const key = s.length && s.every((x) => CHINA_KIDS.has(x)) && s.some((x) => !EGYPT_KIDS.has(x)) ? "C" : s.length && s.every((x) => EGYPT_KIDS.has(x)) && s.some((x) => !CHINA_KIDS.has(x)) ? "D" : null;
    if (!key) warn.push(`kids product ${r.slug}: sizes ${s.join(",")} match neither chart — skipped`);
    else {
      perProduct.push({ id: r.product_id, slug: r.slug, key });
      plan.push(`product ${r.slug} (sizes ${[...s].sort((a, b) => Number(a) - Number(b)).join(",")}) ← chart ${key}`);
    }
  }

  // 3. coverage: which chart each product ends up with, and sizes the chart doesn't know
  const chartFor = (catId: number | null, productId: number): keyof typeof CHARTS | null => {
    const pp = perProduct.find((x) => x.id === productId);
    if (pp) return pp.key;
    const cat = catId ? byId.get(catId) : undefined;
    return (cat && ON_CATEGORY[cat.slug]) ?? (cat?.parentId ? ON_CATEGORY[byId.get(cat.parentId)?.slug ?? ""] : undefined) ?? null;
  };
  const tally: Record<string, number> = {};
  const noChart: string[] = [];
  for (const r of sizes.rows) {
    const key = chartFor(r.category_id, r.product_id);
    tally[key ?? "none"] = (tally[key ?? "none"] ?? 0) + 1;
    if (!key) noChart.push(r.slug);
    else {
      const known = new Set(CHARTS[key].chart.rows.map((x) => x.size));
      const missing = r.sizes.filter((x) => !known.has(x));
      if (missing.length) warn.push(`${r.slug}: sizes ${missing.join(",")} are not in chart ${key}`);
    }
  }

  console.log(apply ? "APPLY (--force)" : "DRY RUN — nothing written.\n");
  for (const [k, v] of Object.entries(CHARTS)) {
    console.log(`Chart ${k} — ${v.title}${v.chart.noteAr ? `  · note «${v.chart.noteAr}» / "${v.chart.noteEn}"` : ""}`);
    for (const row of v.chart.rows) {
      const vals = Object.entries(row.values).map(([c, n]) => `${c} ${n}`).join(", ");
      console.log(`   ${row.size.padEnd(4)} ${vals.padEnd(22)} height ${row.heightMin}–${row.heightMax}${row.weightMin != null ? `  weight ${row.weightMin}–${row.weightMax}` : ""}${row.age ? `  age ${row.age}` : ""}`);
    }
  }
  console.log("\nWrites:");
  for (const l of plan) console.log(`  - ${l}`);
  console.log(`\nProducts by chart after this: ${Object.entries(tally).map(([k, n]) => `${k}: ${n}`).join(" · ")}`);
  console.log(`No chart (assistant hidden): ${noChart.join(", ") || "—"}`);
  console.log(warn.length ? `\nNotes:\n${warn.map((w) => `  ! ${w}`).join("\n")}` : "\nNotes: none");

  if (!apply) {
    if (wantsApply) {
      console.log(`${OVERWRITE_WARNING}\n     Nothing was written. To write anyway: --apply --force`);
      process.exit(1);
    }
    process.exit(0);
  }
  console.log(`${OVERWRITE_WARNING}\n     --force given: writing now.`);

  const [{ ok }] = (await db.execute<{ ok: boolean }>(sql`select exists (select 1 from information_schema.columns where table_name = 'products' and column_name = 'size_chart') ok`)).rows;
  if (!ok) throw new Error("products.size_chart is missing — run `npm run setup` first (Base migration 0010).");
  await db.transaction(async (tx) => {
    for (const [slug, key] of Object.entries(ON_CATEGORY)) await tx.update(C).set({ sizeChart: CHARTS[key].chart, updatedAt: new Date() }).where(eq(C.slug, slug));
    for (const x of perProduct) await tx.update(P).set({ sizeChart: CHARTS[x.key].chart, updatedAt: new Date() }).where(eq(P.id, x.id));
    // The kids category itself never gets a chart (both kids systems live in it).
    if (kidsId) await tx.update(C).set({ sizeChart: null }).where(and(eq(C.id, kidsId), isNull(C.parentId)));
    void inArray;
  });
  console.log("\nWritten.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
