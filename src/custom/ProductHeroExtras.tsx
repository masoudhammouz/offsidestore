"use client";

/**
 * STORE SLOT — «اطبع ظهرك» / back print preview, under the pickers.
 * Shows the back of the shirt with the selected player's name (arched,
 * uppercase) above a big number, updating as the player choice changes.
 * The name comes from the ENGLISH value ("Lamine Yamal 10" → LAMINE YAMAL / 10)
 * because real shirts print Latin names. "No name" → a clean back.
 *
 * Shirt: a product image whose alt text says back / ظهر / خلف (admin → product
 * images) with the print overlaid; otherwise an SVG silhouette tinted with the
 * team color (config.ts). Renders nothing for products without a player attribute.
 */
import type { ProductHeroExtrasProps } from "@/core/custom-types";
import { img } from "@/lib/images";
import { tr } from "@/lib/t";
import { BRAND, inkOn, isNoName, parsePlayer, PLAYER_ATTR, teamColor, VERSIONS } from "./config";

const BACK_ALT = /\b(back)\b|ظهر|خلف/i;

/** Team key from a child category slug ("economy-barcelona" → "barcelona"), else null. */
function teamFromSlug(slug: string | undefined): string | null {
  if (!slug) return null;
  const v = VERSIONS.find((x) => slug.startsWith(`${x.slug}-`));
  return v ? slug.slice(v.slug.length + 1) : null;
}

export function ProductHeroExtras({ locale, product, selected }: ProductHeroExtrasProps) {
  const t = tr(locale);
  const attr = product.attributes.find((a) => a.code === PLAYER_ATTR);
  if (!attr) return null;

  const chosen = selected[PLAYER_ATTR];
  const value = chosen ? attr.values.find((v) => v.id === chosen.id) : undefined;
  const print = value ? parsePlayer(value.valueEn) : null;
  const plain = !!value && isNoName(value.valueEn);

  const team = teamFromSlug(product.category?.slug);
  const tint = team ? teamColor(team) : BRAND.navy;
  const ink = inkOn(tint);
  const back = product.images.find((im) => BACK_ALT.test(`${im.altEn ?? ""} ${im.altAr ?? ""}`));

  const caption = !value
    ? t("اختار لاعب وشوف الاسم والرقم على ظهر القميص", "Pick a player to see the name and number on the back")
    : plain
      ? t("ظهر سادة — بدون اسم ولا رقم", "Plain back — no name or number")
      : t(`على الظهر: ${print?.name} ${print?.number}`, `On the back: ${print?.name} ${print?.number}`);

  return (
    <section aria-labelledby="ofs-backprint" className="overflow-hidden rounded-2xl border border-chalk/10 bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-chalk/10 px-4 py-2.5">
        <h2 id="ofs-backprint" className="font-head text-base text-chalk">
          {t("اطبع ظهرك", "Back print")}
        </h2>
        <span className="font-num text-[11px] tracking-[0.25em] text-signal" dir="ltr">
          PREVIEW
        </span>
      </div>
      <figure className="flex items-center gap-4 p-4">
        <div className="relative aspect-[10/11] w-36 shrink-0 sm:w-44">
          <svg viewBox="0 0 200 220" className="h-full w-full" role="img" aria-label={caption}>
            <defs>
              <clipPath id="ofs-shirt">
                <path d={SHIRT} />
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
                <image href={img(back.url, 480)} x="0" y="0" width="200" height="220" preserveAspectRatio="xMidYMid slice" />
              </g>
            ) : (
              <>
                <path d={SHIRT} fill={tint} />
                <path d={SHIRT} fill="url(#ofs-shade)" />
                <path d="M78 20 Q100 34 122 20" fill="none" stroke={ink} strokeOpacity=".35" strokeWidth="3" />
              </>
            )}
            <path d={SHIRT} fill="none" stroke="#F4F1EA" strokeOpacity=".25" strokeWidth="1.5" />

            {print && (
              <g key={`${print.name}-${print.number}`} className="ofs-print" fill={back ? "#F4F1EA" : ink} style={{ fontFamily: "var(--ofs-num)" }}>
                <text fontSize={Math.max(10, Math.min(19, 190 / Math.max(print.name.length, 1)))} letterSpacing="1.2" textAnchor="middle">
                  <textPath href="#ofs-arc" startOffset="50%">
                    {print.name}
                  </textPath>
                </text>
                {print.number && (
                  <text x="100" y="172" fontSize="86" textAnchor="middle" letterSpacing="2">
                    {print.number}
                  </text>
                )}
              </g>
            )}
          </svg>
        </div>
        <figcaption aria-live="polite" className="text-sm text-grey1">
          <span className="block text-chalk">{caption}</span>
          {print && (
            <span className="mt-2 block text-xs text-grey2">
              {t("الاسم بالإنجليزي زي القميص الأصلي.", "Names are printed in Latin letters, like the real kit.")}
            </span>
          )}
        </figcaption>
      </figure>
    </section>
  );
}

/** Shirt back silhouette (viewBox 0 0 200 220): shoulders, short sleeves, straight body. */
const SHIRT =
  "M70 12 Q100 26 130 12 L168 26 Q186 34 196 62 L174 78 L164 66 L164 206 Q164 214 156 214 L44 214 Q36 214 36 206 L36 66 L26 78 L4 62 Q14 34 32 26 Z";
