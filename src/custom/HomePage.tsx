/**
 * STORE SLOT — OFFSIDE home page, concept "Matchday". Fixed order (brief):
 *   1 Kickoff hero · 2 Pick your team · 3 Versions · 4 Today's line-up ·
 *   5 Countdown · 6 Player or fan? · 7 Latest drops · 8 Trust strip
 * The admin's section switches (Settings → Look & colors) still turn sections
 * off: hero → 1, categories → 2+3, featured → 4, countdown → 5, new → 7,
 * trust-bar → 8. Banners / best sellers show only when enabled and not empty.
 * All content comes from props (admin settings); every section has a fallback.
 */
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { HomePageProps, ProductCardData } from "@/core/custom-types";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { ProductGrid } from "@/components/store/product-card";
import { ProductCard } from "./ProductCard";
import { groupTeams, versionOf } from "./config";
import { Hero } from "./home/Hero";
import { LineUp } from "./home/LineUp";
import { PlayerOrFan } from "./home/PlayerOrFan";
import { Scoreboard } from "./home/Scoreboard";
import { TeamStrip, type StripTeam } from "./home/TeamStrip";
import { TrustStrip } from "./home/TrustStrip";
import { Versions } from "./home/Versions";
import { SectionHead } from "./home/ui";

export function HomePage(props: HomePageProps) {
  const { locale, settings: s, tagline, sections, hero, countdown, banners, categoryTree, newArrivals, featured, bestSellers, zones, exchangeDays, extra } = props;
  const t = tr(locale);
  const ar = locale === "ar";
  const on = (k: (typeof sections)[number]) => sections.includes(k);

  const teams: StripTeam[] = groupTeams(categoryTree).map((tm) => ({
    key: tm.key,
    name: ar ? tm.nameAr : tm.nameEn,
    color: tm.color,
    imageUrl: tm.imageUrl,
    versions: tm.versions.map((v) => ({
      slug: v.slug,
      badge: v.version.badge,
      label: ar ? v.version.labelAr : v.version.labelEn,
      color: v.version.color,
      ink: v.version.ink,
      price: v.version.price,
      productCount: v.productCount,
    })),
  }));
  // Line-up: the admin's picks; until there are any, best sellers, then the newest shirts.
  const lineup = featured.length > 0 ? featured : bestSellers.length > 0 ? bestSellers : newArrivals;
  const player = categoryTree.some((c) => c.slug === "player-version") ? versionOf("player-version") : null;
  const fan = categoryTree.some((c) => c.slug === "fan-version") ? versionOf("fan-version") : null;

  return (
    <>
      {on("hero") && <Hero locale={locale} hero={hero} tagline={tagline} />}
      <div aria-hidden className="ofs-divider" />

      {on("banners") && banners.length > 0 && (
        <section className="ofs-noscroll mx-auto flex max-w-7xl snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-8 sm:px-6" aria-label={t("عروض", "Promotions")}>
          {banners.map((b) => {
            const body = (
              <>
                <picture>
                  {b.imageMobile && <source media="(max-width: 640px)" srcSet={srcSet(b.imageMobile, [480, 640, 828]) ?? img(b.imageMobile, 828)} />}
                  <img src={img(b.imageDesktop, 1400)} srcSet={srcSet(b.imageDesktop, [640, 1080, 1400])} sizes="(min-width: 1280px) 1232px, 92vw" alt={b.title || ""} width={1400} height={600} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover sm:aspect-[21/9]" />
                </picture>
                {b.title && <span className="font-head absolute inset-x-0 bottom-0 rounded-b-2xl bg-gradient-to-t from-black/80 to-transparent p-5 text-2xl text-chalk">{b.title}</span>}
              </>
            );
            return b.href ? (
              <a key={b.id} href={b.href} className="relative w-[92%] shrink-0 snap-center sm:w-full">
                {body}
              </a>
            ) : (
              <div key={b.id} className="relative w-[92%] shrink-0 snap-center sm:w-full">
                {body}
              </div>
            );
          })}
        </section>
      )}

      {on("categories") && teams.length > 0 && (
        <section id="teams" className="ofs-reveal mx-auto max-w-7xl scroll-mt-20 pt-10" aria-labelledby="ofs-teams">
          <SectionHead id="ofs-teams" kicker="TEAM SHEET" title={t("اختار فريقك", "Pick your team")} />
          <TeamStrip teams={teams} />
        </section>
      )}

      {on("categories") && <Versions locale={locale} tree={categoryTree} />}

      {on("featured") && <LineUp locale={locale} products={lineup} />}

      {on("countdown") && countdown && <Scoreboard countdown={countdown} fallbackTitle={t("المباراة الجاية", "Next match")} />}

      {player && fan && <PlayerOrFan locale={locale} player={player} fan={fan} />}

      {on("new") && <Grid id="ofs-new" kicker="NEW SIGNINGS" title={t("آخر الوصول", "Latest drops")} items={newArrivals} href="/shop?sort=new" locale={locale} more={t("عرض الكل", "View all")} />}
      {on("best") && <Grid id="ofs-best" kicker="FAN FAVOURITES" title={t("الأكثر طلباً", "Most wanted")} items={bestSellers} href="/shop?sort=best" locale={locale} more={t("عرض الكل", "View all")} />}

      {newArrivals.length === 0 && featured.length === 0 && (
        <p className="mx-auto max-w-7xl px-6 py-16 text-center text-grey1">{t("القمصان نازلة على الملعب قريباً.", "The shirts are coming out of the tunnel soon.")}</p>
      )}

      {on("trust-bar") && <TrustStrip locale={locale} zones={zones} exchangeDays={exchangeDays} currency={s.currencyCode} />}

      {extra}
    </>
  );
}

function Grid({ id, kicker, title, items, href, locale, more }: { id: string; kicker: string; title: string; items: ProductCardData[]; href: string; locale: string; more: ReactNode }) {
  if (items.length === 0) return null;
  return (
    <section className="ofs-reveal mx-auto max-w-7xl py-10" aria-labelledby={id}>
      <SectionHead
        id={id}
        kicker={kicker}
        title={title}
        action={
          <Link href={href} className="font-head shrink-0 text-sm text-signal hover:underline">
            {more}
          </Link>
        }
      />
      <div className="px-4 sm:px-6">
        <ProductGrid>
          {items.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </ProductGrid>
      </div>
    </section>
  );
}
