/**
 * STORE SLOT — category page header, calm: version badge + link to the parent
 * version, the name (h1), the product count and version price, and on team
 * pages "also in:" links to the same team in the other versions. A short
 * accent line (category accent → team color → version color) under the title.
 * The team image (or initials circle) shows when uploaded / on team pages.
 */
import { Link } from "@/i18n/navigation";
import type { CategoryHeaderProps } from "@/core/custom-types";
import { img } from "@/lib/images";
import { tr } from "@/lib/t";
import { groupTeams, initials, readableOn, teamColor, teamKey, versionLabel, versionOf } from "./config";

export function CategoryHeader({ locale, category: c, categoryTree }: CategoryHeaderProps) {
  const t = tr(locale);
  const version = versionOf(c.parent?.slug) ?? versionOf(c.slug);
  const isTeam = !!c.parent && !!versionOf(c.parent.slug);
  const key = isTeam ? teamKey(c.slug, c.parent?.slug) : null;
  const accent = key ? teamColor(key, c.accentColor) : (c.accentColor ?? version?.color ?? "var(--ofs-yellow)");
  const elsewhere = key ? (groupTeams(categoryTree).find((tm) => tm.key === key)?.versions.filter((v) => v.slug !== c.slug) ?? []) : [];

  return (
    <header className="mb-6 pt-2">
      <div className="flex items-center gap-4">
        {isTeam &&
          (c.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(c.imageUrl, 128)} alt="" width={56} height={56} className="size-14 shrink-0 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="font-head flex size-14 shrink-0 items-center justify-center rounded-full text-base" style={{ background: readableOn(accent).bg, color: readableOn(accent).ink }}>
              {initials(c.name)}
            </span>
          ))}
        <div className="min-w-0 flex-1">
          {(version || c.parent) && (
            <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
              {version && (
                <span className="font-head rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: version.color, color: version.ink }}>
                  {version.badge}
                </span>
              )}
              {c.parent && (
                <Link href={`/c/${c.parent.slug}`} className="text-muted underline-offset-4 hover:text-fg hover:underline">
                  {c.parent.name}
                </Link>
              )}
            </div>
          )}
          <h1 className="font-head text-[clamp(1.75rem,7vw,2.75rem)] leading-tight text-fg">{c.name}</h1>
        </div>
      </div>

      <span aria-hidden className="mt-3 block h-[3px] w-12 rounded-full" style={{ background: accent }} />

      <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-muted">
        <span>
          <span className="font-bold text-fg">{c.productCount}</span> {t("موديل", c.productCount === 1 ? "style" : "styles", c.productCount === 1 ? "דגם" : "דגמים")}
        </span>
        {version?.price != null && (
          <span>
            {t("السعر", "Price")} <span className="font-bold text-fg">{version.price}₪</span>
          </span>
        )}
      </p>
      {c.description && <p className="mt-2 max-w-2xl text-sm text-muted">{c.description}</p>}

      {elsewhere.length > 0 && (
        <nav aria-label={t("نفس الفريق بنسخ ثانية", "Same team in other versions", "אותה קבוצה בגרסאות אחרות")} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">{t("كمان موجود بـ:", "Also in:", "זמין גם ב:")}</span>
          {elsewhere.map((v) => (
            <Link key={v.slug} href={`/c/${v.slug}`} className="flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface ps-1.5 pe-3 transition-colors duration-150 hover:border-fg">
              <span className="font-head rounded-full px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.version.color, color: v.version.ink }}>
                {v.version.badge}
              </span>
              {versionLabel(v.version, locale)}
              {v.version.price != null && <span className="font-bold">{v.version.price}₪</span>}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
