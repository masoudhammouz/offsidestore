/**
 * STORE SLOT — category page header: accent-color gradient, huge name, team
 * image (if uploaded), version badge, product count, breadcrumb to the version.
 * Accent: the category's admin accent color → team color (config) → version color.
 *
 * Not here yet: "also in: نسخة جمهور · أطفال" links to the same team in other
 * versions. The slot only receives this category; it needs the category tree
 * from core (see STORE.md → "Needs Base").
 */
import { Link } from "@/i18n/navigation";
import type { CategoryHeaderProps } from "@/core/custom-types";
import { img } from "@/lib/images";
import { tr } from "@/lib/t";
import { initials, inkOn, teamColor, teamKey, versionOf } from "./config";

export function CategoryHeader({ locale, category: c }: CategoryHeaderProps) {
  const t = tr(locale);
  const version = versionOf(c.parent?.slug) ?? versionOf(c.slug);
  const isTeam = !!c.parent && !!versionOf(c.parent.slug);
  const accent = isTeam ? teamColor(teamKey(c.slug, c.parent?.slug), c.accentColor) : (c.accentColor ?? version?.color ?? "#FFE300");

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
            <span aria-hidden className="font-head flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-chalk/20 text-xl sm:size-24 sm:text-3xl" style={{ background: accent, color: inkOn(accent) }}>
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
        </div>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1" style={{ background: accent }} />
    </header>
  );
}
