/**
 * The 5 versions as dressing-room boards: huge faint shirt number, badge,
 * name, price label (config.ts) and product count (core productCount).
 */
import { Link } from "@/i18n/navigation";
import type { CategoryNode } from "@/lib/catalog";
import { tr } from "@/lib/t";
import { versionNodes } from "../config";
import { SectionHead } from "./ui";

export function Versions({ locale, tree }: { locale: string; tree: CategoryNode[] }) {
  const t = tr(locale);
  const ar = locale === "ar";
  const versions = versionNodes(tree);
  if (versions.length === 0) return null;
  return (
    <section className="ofs-reveal mx-auto max-w-7xl py-10" aria-labelledby="ofs-versions">
      <SectionHead id="ofs-versions" kicker="DRESSING ROOM" title={t("اختار نسختك", "Pick your version")} />
      <ul className="grid grid-cols-2 gap-3 px-4 sm:px-6 lg:grid-cols-5">
        {versions.map(({ node, version: v }, i) => (
          <li key={node.id} className={i === 0 ? "col-span-2 lg:col-span-1" : ""}>
            <Link
              href={`/c/${node.slug}`}
              className="ofs-board relative flex h-full min-h-40 flex-col justify-end overflow-hidden rounded-2xl border border-chalk/10 bg-surface p-4 sm:min-h-48"
              style={{ ["--v" as string]: v.color }}
            >
              {/* top rail with two pegs, like a dressing-room shirt board */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: v.color }} />
              <span aria-hidden className="absolute start-4 top-4 flex gap-1.5">
                <span className="size-2 rounded-full bg-chalk/25" />
                <span className="size-2 rounded-full bg-chalk/25" />
              </span>
              <span aria-hidden className="font-num pointer-events-none absolute -bottom-6 end-1 text-[8.5rem] leading-none sm:text-[10rem]" style={{ color: v.color, opacity: 0.13 }}>
                {v.number}
              </span>

              <span className="font-num w-fit rounded px-2 py-0.5 text-[11px] tracking-[0.2em]" style={{ background: v.color, color: v.ink }}>
                {v.badge}
              </span>
              <span className="font-head mt-2 text-xl text-chalk sm:text-2xl">{ar ? node.nameAr : node.nameEn}</span>
              <span className="mt-1 flex items-baseline justify-between gap-2">
                {v.price != null ? (
                  <span className="font-num text-2xl" style={{ color: v.color }}>
                    {v.price}₪
                  </span>
                ) : (
                  <span />
                )}
                <span className="text-xs text-grey1">{t(`${node.productCount} موديل`, `${node.productCount} style${node.productCount === 1 ? "" : "s"}`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
