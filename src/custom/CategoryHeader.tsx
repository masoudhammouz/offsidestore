/**
 * STORE SLOT — category page header: accent-color gradient, huge name, team
 * image (if uploaded), version badge, product count, breadcrumb to the version.
 * Accent: the category's admin accent color → team color (config) → version color.
 * Team pages: "also in: نسخة جمهور · اقتصادية" — the same team (slug suffix) in
 * the other versions, from the core category tree (only visible categories).
 */
import { Link } from "@/i18n/navigation";
import type { CategoryHeaderProps } from "@/core/custom-types";
import { img } from "@/lib/images";
import { tr } from "@/lib/t";
import { groupTeams, initials, readableOn, teamColor, teamKey, versionOf } from "./config";

export function CategoryHeader({ locale, category: c, categoryTree }: CategoryHeaderProps) {
  const t = tr(locale);
  const ar = locale === "ar";
  const version = versionOf(c.parent?.slug) ?? versionOf(c.slug);
  const isTeam = !!c.parent && !!versionOf(c.parent.slug);
  const key = isTeam ? teamKey(c.slug, c.parent?.slug) : null;
  const accent = key ? teamColor(key, c.accentColor) : (c.accentColor ?? version?.color ?? "#FFE300");
  const elsewhere = key ? (groupTeams(categoryTree).find((tm) => tm.key === key)?.versions.filter((v) => v.slug !== c.slug) ?? []) : [];

  return (
    <header
      className="relative mb-6 overflow-hidden rounded-3xl border border-chalk/10 bg-surface"
      style={{ ["--acc" as string]: accent, background: `linear-gradient(120deg, color-mix(in srgb, ${accent} 38%, #07080B) 0%, #11141A 70%)` }}
    >
      <div aria-hidden className="ofs-stripes absolute inset-0" />
      {version && (
        <span aria-hidden className="font-num pointer-events-none absolute -bottom-8 end-2 text-[9rem] leading-none text-chalk/[0.06] sm:text-[12rem]">
          {version.number}
        </span>
      )}

      <div className="relative flex items-center gap-4 p-5 sm:gap-6 sm:p-8">
        {isTeam &&
          (c.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(c.imageUrl, 192)} alt="" width={96} height={96} className="size-16 shrink-0 rounded-full border-2 border-chalk/20 object-cover sm:size-24" />
          ) : (
            <span aria-hidden className="font-head flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-chalk/20 text-xl sm:size-24 sm:text-3xl" style={{ background: readableOn(accent).bg, color: readableOn(accent).ink }}>
              {initials(c.name)}
            </span>
          ))}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {version && (
              <span className="font-num rounded px-2 py-0.5 text-[11px] tracking-[0.2em]" style={{ background: version.color, color: version.ink }}>
                {version.badge}
              </span>
            )}
            {c.parent && (
              <Link href={`/c/${c.parent.slug}`} className="text-sm text-chalk/80 underline-offset-2 hover:text-signal hover:underline">
                {c.parent.name}
              </Link>
            )}
          </div>
          <h1 className="font-head mt-1 text-[clamp(2rem,9vw,4rem)] leading-none text-chalk">{c.name}</h1>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-sm text-chalk/80">
            <span>
              <span className="font-num text-lg text-signal">{c.productCount}</span> {t("موديل", c.productCount === 1 ? "style" : "styles")}
            </span>
            {version?.price != null && (
              <span>
                {t("السعر", "Price")} <span className="font-num text-lg text-chalk">{version.price}₪</span>
              </span>
            )}
          </p>
          {c.description && <p className="mt-2 max-w-2xl text-sm text-chalk/80">{c.description}</p>}
          {elsewhere.length > 0 && (
            <nav aria-label={t("نفس الفريق بنسخ ثانية", "Same team in other versions")} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-chalk/80">{t("كمان موجود بـ:", "Also in:")}</span>
              {elsewhere.map((v) => (
                <Link
                  key={v.slug}
                  href={`/c/${v.slug}`}
                  className="font-head flex items-center gap-1.5 rounded-full border border-chalk/20 bg-pitch/50 py-1 ps-1.5 pe-3 transition hover:border-[var(--v)]"
                  style={{ ["--v" as string]: v.version.color }}
                >
                  <span className="font-num rounded-full px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: v.version.color, color: v.version.ink }}>
                    {v.version.badge}
                  </span>
                  {ar ? v.version.labelAr : v.version.labelEn}
                  {v.version.price != null && <span className="font-num text-signal">{v.version.price}₪</span>}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1" style={{ background: accent }} />
    </header>
  );
}
