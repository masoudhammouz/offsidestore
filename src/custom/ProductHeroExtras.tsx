"use client";

/**
 * STORE SLOT — under the pickers on the product page:
 *   1. Player / fan products: «شو الفرق؟» / "What's the difference?" → a small
 *      sheet comparing the two versions (text in compare.ts).
 *   2. Products with a player attribute: «شوف طباعة ظهرك» / "Preview your print",
 *      collapsible (closed on phones, open from 1024 px). The back of the shirt
 *      with the selected player's name (arched, uppercase) above the number.
 *      The name comes from the ENGLISH value ("Lamine Yamal 10" → LAMINE YAMAL / 10)
 *      because real shirts print Latin names. "No name" → a clean back.
 * Shirt: a product image whose alt text says back / ظهر / خلف (admin → product
 * images) with the print overlaid; otherwise an SVG silhouette tinted with the
 * team color (config.ts).
 */
import { useEffect, useRef, useState } from "react";
import type { ProductHeroExtrasProps } from "@/core/custom-types";
import { Link } from "@/i18n/navigation";
import { img } from "@/lib/images";
import { byLocale } from "@/lib/localized";
import { tr } from "@/lib/t";
import { isLongSleeveSelected } from "@/lib/sleeve";
import { COMPARE } from "./compare";
import { BRAND, inkOn, isNoName, parsePlayer, PLAYER_ATTR, teamColor, versionLabel, versionOf, versionOfSlug, VERSIONS } from "./config";

const BACK_ALT = /\b(back)\b|ظهر|خلف/i;

/** Team key from a child category slug ("economy-barcelona" → "barcelona"), else null. */
function teamFromSlug(slug: string | undefined): string | null {
  if (!slug) return null;
  const v = VERSIONS.find((x) => slug.startsWith(`${x.slug}-`));
  return v ? slug.slice(v.slug.length + 1) : null;
}

export function ProductHeroExtras({ locale, product, selected }: ProductHeroExtrasProps) {
  const version = versionOfSlug(product.category?.slug);
  const compare = version?.slug === "player-version" || version?.slug === "fan-version";
  const attr = product.attributes.find((a) => a.code === PLAYER_ATTR);
  if (!compare && !attr) return null;
  return (
    <div className="space-y-3">
      {compare && <Difference locale={locale} />}
      {attr && <BackPrint locale={locale} product={product} selected={selected} />}
    </div>
  );
}

/* ───────────── "What's the difference?" ───────────── */

function Difference({ locale }: { locale: string }) {
  const t = tr(locale);
  const L = (x: { ar: string; en: string; he: string }) => byLocale(locale, x.ar, x.en, x.he);
  const [open, setOpen] = useState(false);
  const closer = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const player = versionOf("player-version")!;
  const fan = versionOf("fan-version")!;
  const pName = versionLabel(player, locale);
  const fName = versionLabel(fan, locale);

  useEffect(() => {
    if (!open) return;
    const btn = opener.current;
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // Back to the link that opened it (Safari doesn't focus buttons on click, so not activeElement).
      btn?.focus();
    };
  }, [open]);

  return (
    <>
      <button ref={opener} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fg underline decoration-fg/30 decoration-2 underline-offset-4 hover:decoration-fg">
        <svg viewBox="0 0 24 24" className="size-4 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.3M12 17h.01" />
        </svg>
        {L(COMPARE.link)}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="ofs-diff">
          <div className="ofs-sheet absolute inset-0 bg-[var(--ofs-overlay)]" onClick={() => setOpen(false)} />
          <div className="ofs-rise relative max-h-[85svh] w-full max-w-md overflow-y-auto rounded-t-2xl border-t border-line bg-surface p-5 pb-8 text-fg sm:rounded-2xl sm:border">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 id="ofs-diff" className="font-head text-xl">
                {L(COMPARE.title)}
              </h2>
              <button ref={closer} type="button" onClick={() => setOpen(false)} aria-label={t("إغلاق", "Close")} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-fg/5">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-muted">{L(COMPARE.intro)}</p>
            <table className="mt-4 w-full table-fixed text-start text-sm">
              <thead>
                <tr className="border-b border-line">
                  <td className="w-[4.5rem] py-2" />
                  {[player, fan].map((v) => (
                    <th key={v.slug} scope="col" className="py-2 pe-2 text-start">
                      <span className="font-head rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.color, color: v.ink }}>
                        {v.badge}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPARE.points.map((p) => (
                  <tr key={p.label.en}>
                    <th scope="row" className="py-2.5 pe-2 text-start font-normal text-muted">
                      {L(p.label)}
                    </th>
                    <td className="py-2.5 pe-2">{L(p.player)}</td>
                    <td className="py-2.5">{L(p.fan)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="py-2.5 pe-2 text-start font-normal text-muted">
                    {t("السعر", "Price")}
                  </th>
                  <td className="py-2.5 pe-2 font-bold">{player.price != null ? `${player.price}₪` : "—"}</td>
                  <td className="py-2.5 font-bold">{fan.price != null ? `${fan.price}₪` : "—"}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-4 rounded-lg bg-page px-3 py-2.5 text-sm">{L(COMPARE.tip)}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <Link href={`/c/${player.slug}`} className="underline underline-offset-4">
                {pName}
              </Link>
              <Link href={`/c/${fan.slug}`} className="underline underline-offset-4">
                {fName}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ───────────── Back print preview ───────────── */

function BackPrint({ locale, product, selected }: Pick<ProductHeroExtrasProps, "locale" | "product" | "selected">) {
  const t = tr(locale);
  const details = useRef<HTMLDetailsElement>(null);
  // Closed on phones (keeps the buy button close); open from 1024 px.
  useEffect(() => {
    if (details.current && window.matchMedia("(min-width: 1024px)").matches) details.current.open = true;
  }, []);

  const attr = product.attributes.find((a) => a.code === PLAYER_ATTR)!;
  const chosen = selected[PLAYER_ATTR];
  const value = chosen ? attr.values.find((v) => v.id === chosen.id) : undefined;
  const print = value ? parsePlayer(value.valueEn) : null;
  const plain = !!value && isNoName(value.valueEn);

  const team = teamFromSlug(product.category?.slug);
  const tint = team ? teamColor(team) : BRAND.navy;
  const ink = inkOn(tint);
  const back = product.images.find((im) => BACK_ALT.test(`${im.altEn ?? ""} ${im.altAr ?? ""}`));
  // «كم طويل» selected → the silhouette gets long sleeves.
  const shirt = isLongSleeveSelected(product.attributes, selected) ? SHIRT_LONG : SHIRT;

  const caption = !value
    ? t("اختار لاعب وشوف الاسم والرقم على ظهر القميص", "Pick a player to see the name and number on the back", "בחרו שחקן כדי לראות את השם והמספר על הגב")
    : plain
      ? t("ظهر سادة — بدون اسم ولا رقم", "Plain back — no name or number", "גב חלק — בלי שם ומספר")
      : t(`على الظهر: ${print?.name} ${print?.number}`, `On the back: ${print?.name} ${print?.number}`, `על הגב: ${print?.name} ${print?.number}`);

  return (
    <details ref={details} className="group rounded-xl border border-line bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {t("شوف طباعة ظهرك", "Preview your print", "תצוגה מקדימה של ההדפסה")}
        <svg viewBox="0 0 24 24" className="size-4 text-muted transition-transform duration-150 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <figure className="flex items-center gap-4 border-t border-line p-4">
        <div className="relative aspect-[10/11] w-24 shrink-0 sm:w-28">
          <svg viewBox="0 0 200 220" className="h-full w-full" role="img" aria-label={caption}>
            <defs>
              <clipPath id="ofs-shirt">
                <path d={shirt} />
              </clipPath>
              <path id="ofs-arc" d="M48 84 Q100 62 152 84" />
              <linearGradient id="ofs-shade" x1="0" x2="1">
                <stop offset="0" stopColor="#000" stopOpacity=".18" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".06" />
                <stop offset="1" stopColor="#000" stopOpacity=".22" />
              </linearGradient>
            </defs>
            {back ? (
              <g clipPath="url(#ofs-shirt)">
                <image href={img(back.url, 320)} x="0" y="0" width="200" height="220" preserveAspectRatio="xMidYMid slice" />
              </g>
            ) : (
              <>
                <path d={shirt} fill={tint} />
                <path d={shirt} fill="url(#ofs-shade)" />
                <path d="M78 20 Q100 34 122 20" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="3" />
              </>
            )}
            <path d={shirt} fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" />

            {print && (
              <g key={`${print.name}-${print.number}`} className="ofs-print" fill={back ? BRAND.chalk : ink} style={{ fontFamily: "var(--ofs-head)", fontWeight: 700 }}>
                <text fontSize={Math.max(10, Math.min(18, 180 / Math.max(print.name.length, 1)))} letterSpacing="1" textAnchor="middle">
                  <textPath href="#ofs-arc" startOffset="50%">
                    {print.name}
                  </textPath>
                </text>
                {print.number && (
                  <text x="100" y="170" fontSize="78" textAnchor="middle">
                    {print.number}
                  </text>
                )}
              </g>
            )}
          </svg>
        </div>
        <figcaption aria-live="polite" className="text-sm">
          <span className="block text-fg">{caption}</span>
          {print && <span className="mt-1.5 block text-xs text-muted">{t("الاسم بالإنجليزي زي القميص الأصلي.", "Names are printed in Latin letters, like the real kit.", "השמות מודפסים באותיות לועזיות, כמו בחולצה המקורית.")}</span>}
        </figcaption>
      </figure>
    </details>
  );
}

/** Shirt back silhouettes (viewBox 0 0 200 220): shoulders, short / long sleeves, straight body. */
const SHIRT =
  "M70 12 Q100 26 130 12 L168 26 Q186 34 196 62 L174 78 L164 66 L164 206 Q164 214 156 214 L44 214 Q36 214 36 206 L36 66 L26 78 L4 62 Q14 34 32 26 Z";
const SHIRT_LONG =
  "M70 12 Q100 26 130 12 L168 26 Q188 34 192 62 L199 196 L178 199 L164 92 L164 206 Q164 214 156 214 L44 214 Q36 214 36 206 L36 92 L22 199 L1 196 L8 62 Q12 34 32 26 Z";
