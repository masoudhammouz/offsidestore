/**
 * STORE SLOT — OFFSIDE home page, "Matchday, calm". Fixed order:
 *   Hero or Banners · (countdown, only when set) · Versions (dressing-room boards) ·
 *   Pick your team · Today's line-up (the pitch, main featured) · Latest ·
 *   Player or fan? (slider) · Trust strip
 * The admin's section switches (Settings → Look & colors) still turn them off:
 * hero, banners, countdown, categories → versions + teams, featured → line-up,
 * new → latest, trust-bar. Best sellers are not shown here.
 * Banners take the Hero's place at the top when at least one is shown
 * (active, in its dates, "banners" switch on); with none, the Hero is back.
 * More than one = a slider (home/Banners.tsx), one = a static image.
 * The line-up is a 4-3-3 pitch (store option "pitch-layout", on by default; off = grid).
 * Spacing: 64 px between sections on phones, 96 px on desktop (home/ui.tsx SECTION).
 */
import { Link } from "@/i18n/navigation";
import type { HomePageProps, ProductCardData } from "@/core/custom-types";
import { customOption } from "@/lib/custom-options";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { ProductGrid } from "@/components/store/product-card";
import { ProductCard } from "./ProductCard";
import { groupTeams, versionLabel, versionOf } from "./config";
import { Banners } from "./home/Banners";
import { Hero } from "./home/Hero";
import { LineUp } from "./home/LineUp";
import { PlayerOrFan } from "./home/PlayerOrFan";
import { Scoreboard } from "./home/Scoreboard";
import { TeamStrip, type StripTeam } from "./home/TeamStrip";
import { TrustStrip } from "./home/TrustStrip";
import { Versions } from "./home/Versions";
import { MoreLink, SECTION, SectionHead } from "./home/ui";

export function HomePage(props: HomePageProps) {
  const { locale, settings: s, storeName, tagline, sections, hero, banners, countdown, categoryTree, newArrivals, featured, bestSellers, zones, exchangeDays, extra } = props;
  const t = tr(locale);
  const on = (k: (typeof sections)[number]) => sections.includes(k);

  const teams: StripTeam[] = groupTeams(categoryTree).map((tm) => ({
    key: tm.key,
    name: pick(tm, "name", locale),
    color: tm.color,
    imageUrl: tm.imageUrl,
    versions: tm.versions.map((v) => ({
      slug: v.slug,
      badge: v.version.badge,
      label: versionLabel(v.version, locale),
      color: v.version.color,
      ink: v.version.ink,
      price: v.version.price,
      productCount: v.productCount,
    })),
  }));
  // Line-up: the admin's picks, else best sellers (never the newest: "Latest" shows those).
  const lineup = featured.length > 0 ? featured : bestSellers;
  const pitch = customOption(s, "pitch-layout");
  const player = categoryTree.some((c) => c.slug === "player-version") ? versionOf("player-version") : null;
  const fan = categoryTree.some((c) => c.slug === "fan-version") ? versionOf("fan-version") : null;

  return (
    <>
      {on("banners") && banners.length > 0 ? (
        <Banners locale={locale} banners={banners} storeName={storeName} />
      ) : (
        on("hero") && <Hero locale={locale} hero={hero} tagline={tagline} />
      )}

      {on("countdown") && countdown && <Scoreboard countdown={countdown} fallbackTitle={t("المباراة الجاية", "Next match", "המשחק הבא")} />}

      {on("categories") && <Versions locale={locale} tree={categoryTree} sale={props.saleCampaign} />}

      {on("categories") && teams.length > 0 && (
        <section id="teams" className={`${SECTION} scroll-mt-20`} aria-labelledby="ofs-teams">
          <SectionHead id="ofs-teams" eyebrow="TEAM SHEET" locale={locale} title={t("اختار فريقك", "Pick your team", "בחרו את הקבוצה שלכם")} />
          <TeamStrip teams={teams} />
        </section>
      )}

      {on("featured") &&
        (pitch ? (
          <LineUp locale={locale} products={lineup} />
        ) : (
          <Grid id="ofs-lineup" eyebrow="LINE-UP" title={t("تشكيلة اليوم", "Today's line-up", "ההרכב של היום")} items={lineup.slice(0, 8)} href="/shop" locale={locale} more={t("كل المنتجات", "All products")} />
        ))}

      {on("new") && <Grid id="ofs-new" eyebrow="NEW SIGNINGS" title={t("آخر الوصول", "Latest drops", "הגיעו לאחרונה")} items={newArrivals} href="/shop?sort=new" locale={locale} more={t("عرض الكل", "View all", "הצג הכל")} />}

      {newArrivals.length === 0 && lineup.length === 0 && <p className="mx-auto max-w-7xl px-6 py-16 text-center text-muted">{t("القمصان نازلة على الملعب قريباً.", "The shirts are coming out of the tunnel soon.", "החולצות עולות למגרש בקרוב.")}</p>}

      {player && fan && <PlayerOrFan locale={locale} player={player} fan={fan} />}

      {on("trust-bar") && <TrustStrip locale={locale} zones={zones} exchangeDays={exchangeDays} currency={s.currencyCode} />}

      {extra}
    </>
  );
}

function Grid({ id, eyebrow, title, items, href, locale, more }: { id: string; eyebrow: string; title: string; items: ProductCardData[]; href: string; locale: string; more: string }) {
  if (items.length === 0) return null;
  return (
    <section className={SECTION} aria-labelledby={id}>
      <SectionHead
        id={id}
        eyebrow={eyebrow}
        locale={locale}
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
