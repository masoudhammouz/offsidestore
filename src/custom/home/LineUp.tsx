/**
 * «تشكيلة اليوم» — the main featured section: featured products (≤ 11) on a
 * pitch in a formation that fits the count (11 → 4-3-3); the first product
 * leads the attack. Store option "pitch-layout" (on by default; off = grid).
 * Calm: muted grass (dark green / soft green by theme), thin low-contrast chalk,
 * bigger shirts, price only — the name shows on hover / keyboard focus (and is
 * the link's accessible name).
 *
 * Mobile: a vertical pitch, goal to goal (keeps the whole line-up visible; 4
 * players per row still fit 360 px). ≥ 1024 px: landscape, attacking toward
 * the reading direction (RTL-aware).
 */
import { Link } from "@/i18n/navigation";
import type { ProductCardData } from "@/core/custom-types";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { formatPrice } from "@/lib/utils";
import { MoreLink, SECTION, SectionHead } from "./ui";

/** Rows from attack to goal; the last row (1) is the keeper once there are ≥ 4 players. */
const FORMATIONS: Record<number, number[]> = {
  1: [1],
  2: [1, 1],
  3: [2, 1],
  4: [1, 2, 1],
  5: [2, 2, 1],
  6: [1, 2, 2, 1],
  7: [2, 2, 2, 1],
  8: [1, 3, 3, 1],
  9: [2, 3, 3, 1],
  10: [2, 3, 4, 1],
  11: [3, 3, 4, 1],
};

type Spot = { vx: number; vy: number; lx: number; ly: number };

/** Positions in % on the vertical pitch (vx, vy) and the landscape pitch (lx, ly). */
function spots(n: number): { spots: Spot[]; label: string | null } {
  const rows = FORMATIONS[n];
  const keeper = n >= 4;
  const out: Spot[] = [];
  const outfield = keeper ? rows.length - 1 : rows.length;
  rows.forEach((count, r) => {
    const vy = keeper && r === rows.length - 1 ? 88 : outfield === 1 ? 45 : 13 + (r * (keeper ? 56 : 62)) / (outfield - 1);
    for (let k = 0; k < count; k++) {
      const vx = ((k + 1) / (count + 1)) * 100;
      out.push({ vx, vy, lx: 100 - vy, ly: vx });
    }
  });
  const label = keeper ? rows.slice(0, -1).reverse().join("-") : null;
  return { spots: out, label };
}

export function LineUp({ locale, products }: { locale: string; products: ProductCardData[] }) {
  const t = tr(locale);
  const team = products.filter((p) => p.image1).slice(0, 11);
  if (team.length === 0) return null;
  const { spots: pos, label } = spots(team.length);

  return (
    <section className={SECTION} aria-labelledby="ofs-lineup">
      <SectionHead
        id="ofs-lineup"
        eyebrow={label ? `LINE-UP · ${label}` : "LINE-UP"}
        locale={locale}
        title={t("تشكيلة اليوم", "Today's line-up", "ההרכב של היום")}
        action={
          <Link href="/shop" className="group shrink-0">
            <MoreLink>{t("كل المنتجات", "All products")}</MoreLink>
          </Link>
        }
      />
      <div className="px-4 sm:px-6">
        <div className="ofs-grass relative mx-auto aspect-[3/4.7] max-w-md overflow-hidden rounded-card lg:aspect-[16/9] lg:max-w-none">
          <PitchVertical className="absolute inset-0 h-full w-full lg:hidden" />
          <PitchLandscape className="absolute inset-0 hidden h-full w-full lg:block" />
          <ol className="absolute inset-0">
            {team.map((p, i) => {
              const s = pos[i];
              const price = formatPrice(p.pricing.price, p.currency, locale);
              return (
                <li key={p.id} className="ofs-player" style={{ ["--vx" as string]: `${s.vx}%`, ["--vy" as string]: `${s.vy}%`, ["--lx" as string]: `${s.lx}%`, ["--ly" as string]: `${s.ly}%` }}>
                  <Link href={p.href} aria-label={`${p.name} — ${price}`} className="group relative flex flex-col items-center gap-1.5">
                    {/* Name: on hover / keyboard focus only (calm pitch), laid over the shirt so the pitch edge never clips it. */}
                    <span aria-hidden className="pointer-events-none absolute top-1/4 z-10 w-max max-w-32 rounded-md bg-surface px-2 py-1 text-center text-[11px] leading-tight text-fg opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {p.name}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img(p.image1, 160)}
                      srcSet={srcSet(p.image1, [120, 160, 200])}
                      sizes="(min-width: 1024px) 96px, 68px"
                      alt=""
                      width={72}
                      height={72}
                      loading="lazy"
                      decoding="async"
                      className="size-[4.25rem] rounded-full border-2 border-white/70 bg-plate object-cover transition-[border-color] duration-150 group-hover:border-signal group-focus-visible:border-signal lg:size-24"
                    />
                    <span className={`rounded-full bg-page/90 px-2 py-0.5 text-xs leading-tight font-bold lg:text-sm ${p.pricing.onSale ? "text-kick-ink" : "text-fg"}`} dir="ltr">
                      {price}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* Chalk lines: theme-aware, thin and low-contrast (color from .ofs-grass). */
const LINE = { fill: "none", stroke: "currentColor", strokeOpacity: 0.22, strokeWidth: 0.4 } as const;

function PitchVertical({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 143" preserveAspectRatio="none" className={className} aria-hidden>
      <rect x="4" y="4" width="92" height="135" {...LINE} />
      <line x1="4" y1="71.5" x2="96" y2="71.5" {...LINE} />
      <circle cx="50" cy="71.5" r="11" {...LINE} />
      <rect x="24" y="4" width="52" height="20" {...LINE} />
      <rect x="37" y="4" width="26" height="7" {...LINE} />
      <rect x="24" y="119" width="52" height="20" {...LINE} />
      <rect x="37" y="132" width="26" height="7" {...LINE} />
    </svg>
  );
}

function PitchLandscape({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="none" className={className} aria-hidden>
      <rect x="3" y="3" width="154" height="84" {...LINE} />
      <line x1="80" y1="3" x2="80" y2="87" {...LINE} />
      <circle cx="80" cy="45" r="11" {...LINE} />
      <rect x="3" y="22" width="22" height="46" {...LINE} />
      <rect x="3" y="34" width="8" height="22" {...LINE} />
      <rect x="135" y="22" width="22" height="46" {...LINE} />
      <rect x="135" y="34" width="8" height="22" {...LINE} />
    </svg>
  );
}
