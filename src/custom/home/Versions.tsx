/**
 * The 5 versions as dressing-room boards (calm): a colored top rail with two
 * pegs, a big faint shirt number (~6%), the badge, name, price label and the
 * product count (core productCount). Horizontal scroll on phones, 5 columns on desktop.
 */
import { Link } from "@/i18n/navigation";
import type { CategoryNode } from "@/lib/catalog";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { versionNodes } from "../config";
import { SECTION, SectionHead } from "./ui";

export function Versions({ locale, tree }: { locale: string; tree: CategoryNode[] }) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  if (versions.length === 0) return null;
  return (
    <section className={SECTION} aria-labelledby="ofs-versions">
      <SectionHead id="ofs-versions" eyebrow="DRESSING ROOM" locale={locale} title={t("اختار نسختك", "Pick your version", "בחרו את הגרסה שלכם")} />
      <ul className="ofs-noscroll flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:px-6 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible">
        {versions.map(({ node, version: v }) => (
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

              <span className="font-head relative w-fit rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.color, color: v.ink }}>
                {v.badge}
              </span>
              <span className="font-head relative mt-2 text-lg text-fg">{pick(node, "name", locale)}</span>
              <span className="relative mt-1 flex items-baseline justify-between gap-2">
                {v.price != null ? <span className="text-base font-bold text-fg">{v.price}₪</span> : <span />}
                <span className="text-xs text-muted">{t(`${node.productCount} موديل`, `${node.productCount} style${node.productCount === 1 ? "" : "s"}`, node.productCount === 1 ? "דגם אחד" : `${node.productCount} דגמים`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
