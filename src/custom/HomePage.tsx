/**
 * STORE SLOT — OFFSIDE home page, "Matchday, calm". At most 6 sections, fixed order:
 *   1 Hero · (countdown, only when set) · 2 Versions · 3 Pick your team ·
 *   4 Today's line-up (featured) · 5 Latest · 6 Trust strip
 * The admin's section switches (Settings → Look & colors) still turn them off:
 * hero → 1, countdown, categories → 2+3, featured → 4, new → 5, trust-bar → 6.
 * Banners and best sellers are not shown here (kept out to stay calm).
 * The line-up is a product grid; the 4-3-3 pitch is a store option (off by default).
 */
import { Link } from "@/i18n/navigation";
import type { HomePageProps, ProductCardData } from "@/core/custom-types";
import { customOption } from "@/lib/custom-options";
import { tr } from "@/lib/t";
import { ProductGrid } from "@/components/store/product-card";
import { ProductCard } from "./ProductCard";
import { groupTeams } from "./config";
import { Hero } from "./home/Hero";
import { LineUp } from "./home/LineUp";
import { Scoreboard } from "./home/Scoreboard";
import { TeamStrip, type StripTeam } from "./home/TeamStrip";
import { TrustStrip } from "./home/TrustStrip";
import { Versions } from "./home/Versions";
import { MoreLink, SectionHead } from "./home/ui";

export function HomePage(props: HomePageProps) {
  const { locale, settings: s, tagline, sections, hero, countdown, categoryTree, newArrivals, featured, bestSellers, zones, exchangeDays, extra } = props;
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
  // Line-up: the admin's picks, else best sellers (never the newest: that's the next section).
  const lineup = featured.length > 0 ? featured : bestSellers;
  const pitch = customOption(s, "pitch-layout");

  return (
    <>
      {on("hero") && <Hero locale={locale} hero={hero} tagline={tagline} />}

      {on("countdown") && countdown && <Scoreboard countdown={countdown} fallbackTitle={t("المباراة الجاية", "Next match")} />}

      {on("categories") && <Versions locale={locale} tree={categoryTree} />}

      {on("categories") && teams.length > 0 && (
        <section id="teams" className="mx-auto max-w-7xl scroll-mt-20 py-6" aria-labelledby="ofs-teams">
          <SectionHead id="ofs-teams" title={t("اختار فريقك", "Pick your team")} />
          <TeamStrip teams={teams} />
        </section>
      )}

      {on("featured") &&
        (pitch ? (
          <LineUp locale={locale} products={lineup} />
        ) : (
          <Grid id="ofs-lineup" title={t("تشكيلة اليوم", "Today's line-up")} items={lineup.slice(0, 8)} href="/shop" locale={locale} more={t("كل المنتجات", "All products")} />
        ))}

      {on("new") && <Grid id="ofs-new" title={t("آخر الوصول", "Latest")} items={newArrivals} href="/shop?sort=new" locale={locale} more={t("عرض الكل", "View all")} />}

      {newArrivals.length === 0 && lineup.length === 0 && <p className="mx-auto max-w-7xl px-6 py-16 text-center text-muted">{t("القمصان نازلة قريباً.", "Shirts are coming soon.")}</p>}

      {on("trust-bar") && <TrustStrip locale={locale} zones={zones} exchangeDays={exchangeDays} currency={s.currencyCode} />}

      {extra}
    </>
  );
}

function Grid({ id, title, items, href, locale, more }: { id: string; title: string; items: ProductCardData[]; href: string; locale: string; more: string }) {
  if (items.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl py-6" aria-labelledby={id}>
      <SectionHead
        id={id}
        title={title}
        action={
          <Link href={href} className="group shrink-0">
            <MoreLink>{more}</MoreLink>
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
