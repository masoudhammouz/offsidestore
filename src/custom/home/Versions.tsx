/**
 * The 5 versions as dressing-room boards (calm): a colored top rail with two
 * pegs, a big faint shirt number (~6%), the badge, name, price label and the
 * product count (core productCount). Horizontal scroll on phones, 5 columns on desktop.
 * Sale (core saleCampaign, admin → Home page): a card with products on sale gets the
 * discount badge, "from" + lowest sale price + struck regular price, and "Limited time";
 * a campaign pill links to /sale. Nothing on sale or switched off → exactly as before.
 */
import { Link } from "@/i18n/navigation";
import type { HomeSaleCampaign } from "@/core/custom-types";
import type { CategoryNode } from "@/lib/catalog";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { versionNodes } from "../config";
import { SECTION, SectionHead } from "./ui";

const money = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2)}₪`;

export function Versions({ locale, tree, sale }: { locale: string; tree: CategoryNode[]; sale: HomeSaleCampaign | null }) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  if (versions.length === 0) return null;
  const head = <SectionHead id="ofs-versions" eyebrow="DRESSING ROOM" locale={locale} title={t("اختار نسختك", "Pick your version", "בחרו את הגרסה שלכם")} />;
  return (
    <section className={SECTION} aria-labelledby="ofs-versions">
      {sale ? (
        <div className="flex flex-wrap items-end justify-between gap-x-4">
          {head}
          <div className="-mt-2 mb-5 w-full px-4 sm:mt-0 sm:w-auto sm:px-6">
            <Link
              href={sale.href}
              className="flex items-center gap-2 rounded-full bg-navy py-1.5 ps-3 pe-1.5 text-sm text-white ring-1 ring-white/10 transition-[filter] duration-200 hover:brightness-110"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0 fill-signal">
                <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
              </svg>
              <span className="font-head shrink-0">{sale.name}</span>
              {sale.subtitle && (
                <>
                  <span aria-hidden className="text-white/50">·</span>
                  <span className="min-w-0 truncate text-xs text-white/80">{sale.subtitle}</span>
                </>
              )}
              <span className="font-head ofs-gradient-bg ms-auto shrink-0 rounded-full px-3 py-1 text-xs">{t("تسوّق العروض", "Shop the sale", "לקנייה במבצע")}</span>
            </Link>
          </div>
        </div>
      ) : (
        head
      )}
      <ul className="ofs-noscroll flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:px-6 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible">
        {versions.map(({ node, version: v }) => {
          const s = sale?.categories[node.id];
          const styles = (
            <span className="text-xs text-muted">{t(`${node.productCount} موديل`, `${node.productCount} style${node.productCount === 1 ? "" : "s"}`, node.productCount === 1 ? "דגם אחד" : `${node.productCount} דגמים`)}</span>
          );
          return (
          <li key={node.id} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <Link
              href={`/c/${node.slug}`}
              className="relative flex h-full min-h-44 flex-col justify-end overflow-hidden rounded-card border border-line bg-card px-4 pt-10 pb-4 transition-colors duration-200 hover:border-fg sm:min-h-52"
            >
              {/* top rail + two pegs: the dressing-room shirt board */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: v.color }} />
              <span aria-hidden className="absolute start-4 top-4 flex gap-1.5">
                <span className="size-1.5 rounded-full bg-fg/15" />
                <span className="size-1.5 rounded-full bg-fg/15" />
              </span>
              {/* Decoration only: drawn by CSS (::after) so it isn't text for contrast checks or screen readers. */}
              <span aria-hidden data-num={v.number} className="ofs-board-num font-head pointer-events-none absolute -bottom-5 end-1 text-[7.5rem] leading-none text-fg opacity-[0.06] sm:text-[9rem]" />
              {s && <span className="font-head absolute end-3 top-3 rounded-full bg-kick px-2 py-0.5 text-[11px] text-navy">{s.badge}</span>}

              <span className="font-head relative w-fit rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.color, color: v.ink }}>
                {v.badge}
              </span>
              <span className="font-head relative mt-2 text-lg text-fg">{pick(node, "name", locale)}</span>
              {s ? (
                <>
                  <span className="relative mt-1 flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-[11px] text-muted">{t("من", "from", "החל מ-")}</span>
                    <span className="text-base font-bold text-kick-ink">{money(s.salePrice)}</span>
                    <s className="text-xs text-muted">{money(s.regularPrice)}</s>
                  </span>
                  <span className="relative mt-0.5 flex flex-wrap items-baseline justify-between gap-x-2">
                    {styles}
                    <span className="text-[11px] font-medium text-kick-ink">{t("لفترة محدودة", "Limited time", "לזמן מוגבל")}</span>
                  </span>
                </>
              ) : (
                <span className="relative mt-1 flex items-baseline justify-between gap-2">
                  {v.price != null ? <span className="text-base font-bold text-fg">{v.price}₪</span> : <span />}
                  {styles}
                </span>
              )}
            </Link>
          </li>
          );
        })}
      </ul>
    </section>
  );
}
