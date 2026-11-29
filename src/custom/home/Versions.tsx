/**
 * The 5 versions as compact cards: badge, name, price. A horizontal scroll on
 * phones, 5 columns on desktop.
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
    <section className="mx-auto max-w-7xl py-6" aria-labelledby="ofs-versions">
      <SectionHead id="ofs-versions" title={t("اختار نسختك", "Pick your version")} />
      <ul className="ofs-noscroll flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 sm:px-6 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {versions.map(({ node, version: v }) => (
          <li key={node.id} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <Link href={`/c/${node.slug}`} className="flex h-full flex-col gap-2 rounded-xl border border-line bg-card p-3 transition-colors duration-150 hover:border-fg">
              <span className="font-head w-fit rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.color, color: v.ink }}>
                {v.badge}
              </span>
              <span className="font-head text-base text-fg">{ar ? node.nameAr : node.nameEn}</span>
              {v.price != null && <span className="mt-auto text-sm font-bold text-fg">{v.price}₪</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
