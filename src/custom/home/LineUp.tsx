/**
 * «تشكيلة اليوم» — featured products (≤ 11) on a dark-green pitch in a
 * formation that fits the count (11 → 4-3-3). The first product leads the attack.
 *
 * Mobile: a vertical pitch, goal to goal (decision in STORE.md: keeps the
 * whole line-up visible at once, and 4 players per row still fit 360 px).
 * ≥ 1024 px: a landscape pitch, attacking toward the reading direction (RTL-aware).
 */
import { Link } from "@/i18n/navigation";
import type { ProductCardData } from "@/core/custom-types";
import { img } from "@/lib/images";
import { tr } from "@/lib/t";
import { formatPrice } from "@/lib/utils";
import { SectionHead } from "./ui";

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
    const vy = keeper && r === rows.length - 1 ? 89 : outfield === 1 ? 45 : 13 + (r * (keeper ? 58 : 62)) / (outfield - 1);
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
    <section className="ofs-reveal mx-auto max-w-7xl py-10" aria-labelledby="ofs-lineup">
      <SectionHead
        id="ofs-lineup"
        kicker={label ? `LINE-UP · ${label}` : "LINE-UP"}
        title={t("تشكيلة اليوم", "Today's line-up")}
        action={
          <Link href="/shop" className="font-head shrink-0 text-sm text-signal hover:underline">
            {t("كل المنتجات", "All products")}
          </Link>
        }
      />
      <div className="px-4 sm:px-6">
        <div className="ofs-grass relative mx-auto aspect-[3/4.3] max-w-md overflow-hidden rounded-3xl border border-chalk/10 lg:aspect-[16/9] lg:max-w-none">
          <PitchVertical className="absolute inset-0 h-full w-full lg:hidden" />
          <PitchLandscape className="absolute inset-0 hidden h-full w-full lg:block" />
          <ol className="absolute inset-0">
            {team.map((p, i) => {
              const s = pos[i];
              const price = formatPrice(p.pricing.price, p.currency, locale);
              return (
                <li key={p.id} className="ofs-player" style={{ ["--vx" as string]: `${s.vx}%`, ["--vy" as string]: `${s.vy}%`, ["--lx" as string]: `${s.lx}%`, ["--ly" as string]: `${s.ly}%` }}>
                  <Link href={p.href} aria-label={`${p.name} — ${price}`} className="group flex w-[72px] flex-col items-center gap-1 lg:w-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img(p.image1, 96)}
                      srcSet={`${img(p.image1, 96)} 1x, ${img(p.image1, 192)} 2x`}
                      alt=""
                      width={56}
                      height={56}
                      loading="lazy"
                      decoding="async"
                      className="size-14 rounded-full border-2 border-chalk/80 bg-navy object-cover shadow-lg transition group-hover:scale-110 group-hover:border-signal group-focus-visible:border-signal lg:size-[72px]"
                    />
                    <span className={`font-num rounded-md bg-pitch/85 px-1.5 py-0.5 text-xs leading-none lg:text-sm ${p.pricing.onSale ? "text-kick" : "text-signal"}`} dir="ltr">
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

const LINE = { fill: "none", stroke: "#F4F1EA", strokeOpacity: 0.28, strokeWidth: 0.5 } as const;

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
