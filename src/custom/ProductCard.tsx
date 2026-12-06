/**
 * STORE SLOT — OFFSIDE product card, calm (every grid: home, category, search, sale, related).
 *   Image on a plain neutral plate (4:5; light grey / dark navy by theme) ·
 *   small version badge top-start · name (2 lines max) · bold price, old price
 *   struck through on sale · one quiet players line ("Pedri, Yamal +2") ·
 *   SOLD OUT overlay label / «آخر القطع» text tag.
 * Hover: the second image fades in (≤ 200 ms). Prices: product.pricing as given.
 */
import { Link } from "@/i18n/navigation";
import type { ProductCardProps } from "@/core/custom-types";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { formatPrice } from "@/lib/utils";
import { isNoName, PLAYER_ATTR, versionOfProduct } from "./config";

const SIZES = "(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw";
const WIDTHS = [240, 360, 480, 600, 800];

export function ProductCard({ product: p, locale, priority = false }: ProductCardProps) {
  const t = tr(locale);
  const { price, was, onSale } = p.pricing;
  const soldOut = !p.inStock;
  const version = versionOfProduct(p);

  // In-stock player names, "No name" left out: "Pedri, Yamal +2".
  const named = (p.attributes.find((a) => a.code === PLAYER_ATTR)?.values ?? []).filter((v) => !isNoName(v.value)).map((v) => v.value.replace(/\s*\d{1,2}$/, ""));
  const players = named.length > 0 ? `${named.slice(0, 2).join(locale === "ar" ? "، " : ", ")}${named.length > 2 ? ` +${named.length - 2}` : ""}` : null;

  return (
    <Link href={p.href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-plate">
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
            className={`ofs-card-img h-full w-full object-cover ${p.image2 && !soldOut ? "group-hover:opacity-0" : ""}`}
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
            className="ofs-card-img absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100"
          />
        )}

        {version && (
          <span className="font-head absolute start-2 top-2 rounded px-1.5 py-0.5 text-[10px] leading-tight tracking-wider" style={{ background: version.color, color: version.ink }}>
            {version.badge}
          </span>
        )}

        {soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-page/55">
            <span className="font-head rounded bg-fg px-2.5 py-1 text-xs tracking-wide text-page">{t("نفدت", "SOLD OUT", "אזל")}</span>
          </span>
        ) : (
          p.lowStock && <span className="absolute start-2 bottom-2 rounded bg-surface px-1.5 py-0.5 text-[11px] font-medium text-kick-ink">{t("آخر القطع", "Last pieces")}</span>
        )}
      </div>

      <div className="mt-2 space-y-1 px-0.5">
        {/* Not a heading: cards sit under h1 (category) or h2 (home). */}
        <p className="line-clamp-2 text-sm leading-snug text-fg">{p.name}</p>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className={`text-[15px] font-bold ${onSale ? "text-kick-ink" : "text-fg"}`}>{formatPrice(price, p.currency, locale)}</span>
          {was && (
            <span className="text-xs text-muted line-through">
              <span className="sr-only">{t("بدل", "was", "במקום")} </span>
              {formatPrice(was, p.currency, locale)}
            </span>
          )}
        </p>
        {players && !soldOut && <p className="truncate text-xs text-muted">{players}</p>}
        {p.longSleeve && <p className="text-xs font-medium text-fg">{t("كم طويل متوفر", "Long sleeve available")}</p>}
      </div>
    </Link>
  );
}
