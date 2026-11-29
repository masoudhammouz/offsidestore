/**
 * STORE SLOT — the OFFSIDE "player card" (every grid: home, category, search, sale, related).
 * Thin gradient frame · version badge (parent category) · shirt on a navy
 * striped panel · price as a big Anton "rating" in the corner (sale: new price
 * big, old struck through, sale badge) · name · in-stock player chips (first 3,
 * "+N"; "No name" hidden unless it's the only one) · SOLD OUT stamp / «آخر القطع».
 * Desktop hover: light CSS 3D tilt + a passing shine (off on touch and reduced motion).
 * Prices: product.pricing exactly as given (= checkout price); never recomputed.
 */
import { Link } from "@/i18n/navigation";
import type { ProductCardProps } from "@/core/custom-types";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { isNoName, PLAYER_ATTR, versionOfProduct } from "./config";
import { priceParts } from "./price";

const SIZES = "(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw";
const WIDTHS = [240, 360, 480, 600, 800];

export function ProductCard({ product: p, locale, priority = false }: ProductCardProps) {
  const t = tr(locale);
  const { price, was, onSale, badge } = p.pricing;
  const soldOut = !p.inStock;
  const version = versionOfProduct(p);
  const now = priceParts(price, p.currency, locale);
  const old = was ? priceParts(was, p.currency, locale) : null;

  // In-stock player names: hide "No name" unless it's the only value.
  const players = p.attributes.find((a) => a.code === PLAYER_ATTR)?.values ?? [];
  const named = players.filter((v) => !isNoName(v.value));
  const chips = named.length > 0 ? named.map((v) => v.value) : players.length > 0 ? [t("بدون اسم", "No name")] : [];
  const extra = chips.length - 3;

  return (
    <Link href={p.href} className="ofs-card group block rounded-2xl p-px">
      <div className="relative flex h-full flex-col overflow-hidden rounded-[15px] bg-surface">
        {/* Image panel */}
        <div className="ofs-card-panel relative aspect-[4/5] overflow-hidden bg-navy">
          {p.image1 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img(p.image1, 600)}
              srcSet={srcSet(p.image1, WIDTHS)}
              sizes={SIZES}
              alt={p.name}
              width={600}
              height={750}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              decoding="async"
              className={`relative h-full w-full object-cover transition duration-500 ${p.image2 ? "group-hover:opacity-0" : ""} ${soldOut ? "opacity-50 grayscale" : ""}`}
            />
          )}
          {p.image2 && !soldOut && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img(p.image2, 600)}
              srcSet={srcSet(p.image2, WIDTHS)}
              sizes={SIZES}
              alt=""
              width={600}
              height={750}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}
          <span aria-hidden className="ofs-card-shine" />

          {/* Price "rating" — top start corner */}
          <span className="absolute start-0 top-0 flex flex-col items-center rounded-ee-2xl bg-pitch/85 px-2.5 pt-1.5 pb-2 backdrop-blur-sm">
            <span className={`font-num flex items-start leading-none ${onSale ? "text-kick" : "text-signal"}`} dir="ltr">
              <span className="text-[1.9rem] sm:text-[2.2rem]">{now.num}</span>
              <span className="ms-0.5 mt-1 text-sm">{now.sym}</span>
            </span>
            {old && (
              <span className="font-num text-xs leading-none text-grey2 line-through" dir="ltr">
                <span className="sr-only">{t("بدل", "was")} </span>
                {old.num}
                {old.sym}
              </span>
            )}
          </span>

          {/* Badges — top end */}
          <span className="absolute end-2 top-2 flex flex-col items-end gap-1">
            {version && (
              <span className="font-num rounded px-1.5 py-0.5 text-[10px] tracking-[0.15em] shadow" style={{ background: version.color, color: version.ink }}>
                {version.badge}
              </span>
            )}
            {onSale && !soldOut && badge && <span className="ofs-gradient-bg rounded px-1.5 py-0.5 text-[11px] font-bold shadow">{badge}</span>}
          </span>

          {soldOut ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="font-num -rotate-12 rounded-md border-[3px] border-kick bg-pitch/70 px-3 py-1 text-center text-xl leading-tight tracking-wider text-kick shadow-lg">
                {t("نفدت", "SOLD OUT")}
                {locale === "ar" && (
                  <span className="block text-xs tracking-[0.3em]" dir="ltr">
                    SOLD OUT
                  </span>
                )}
              </span>
            </span>
          ) : (
            p.lowStock && <span className="font-head absolute inset-x-2 bottom-2 w-fit rounded-full bg-kick px-2.5 py-0.5 text-[11px] text-pitch shadow">{t("آخر القطع", "Last pieces")}</span>
          )}
        </div>

        {/* Name + player chips */}
        <div className="flex flex-1 flex-col gap-2 p-3">
          {/* Not a heading: cards sit under h1 (category) or h2 (home) — a fixed h3 broke heading order. */}
          <p className="line-clamp-2 text-sm leading-snug font-medium text-chalk">{p.name}</p>
          {chips.length > 0 && !soldOut && (
            <ul className="mt-auto flex flex-wrap gap-1" aria-label={t("اللاعبين المتوفرين", "Players in stock")}>
              {chips.slice(0, 3).map((c, i) => (
                <li key={`${c}-${i}`} className="rounded-full border border-chalk/15 bg-pitch/60 px-2 py-0.5 text-[11px] text-grey1">
                  {c}
                </li>
              ))}
              {extra > 0 && (
                <li className="rounded-full bg-chalk/10 px-2 py-0.5 text-[11px] text-chalk" aria-label={t(`و${extra} غيرهم`, `and ${extra} more`)}>
                  +{extra}
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
    </Link>
  );
}
