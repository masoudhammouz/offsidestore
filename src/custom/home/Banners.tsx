/**
 * Banners at the top of the home page, in place of the Hero (HomePage.tsx).
 * Same structure as the Base banner strip (src/core/defaults/home-page.tsx):
 * a CSS scroll-snap slider (no JS), desktop image + optional mobile image
 * (≤640px), first image eager/high priority. One banner = a static image.
 * OFFSIDE look: Changa title + subtitle on the dark side of the image (phones:
 * bottom, centered; ≥768px: a text box as wide as its text (≤40%), stuck to
 * the left edge in any language, vertically centered, text-start inside),
 * the primary button for "Shop now". The whole banner links to its saved URL.
 */
import type { HomeBanner } from "@/core/custom-types";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";

export function Banners({ locale, banners, storeName }: { locale: string; banners: HomeBanner[]; storeName: string }) {
  const t = tr(locale);
  return (
    <section className="relative" aria-label={t("العروض", "Offers", "מבצעים")}>
      {/* The Hero holds the page's h1; with banners in its place, keep one (hidden). */}
      <h1 className="sr-only">{storeName}</h1>
      <div className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none]">
        {banners.map((b, i) => {
          const inner = (
            <div className="relative w-full">
              <picture>
                {b.imageMobile && <source media="(max-width: 640px)" srcSet={srcSet(b.imageMobile, [480, 640, 828, 1080]) ?? img(b.imageMobile, 828)} />}
                <img
                  src={img(b.imageDesktop, 1600)}
                  srcSet={srcSet(b.imageDesktop, [640, 1080, 1400, 1920])}
                  sizes="100vw"
                  alt={b.title || storeName}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  className="aspect-[4/5] w-full object-cover sm:aspect-[21/9]"
                />
              </picture>
              {(b.title || b.subtitle) && (
                <div className="absolute inset-0 flex flex-col items-center justify-end gap-2 bg-gradient-to-t from-black/75 via-black/25 to-transparent px-5 pb-8 pt-16 text-center text-[#F4F1EA] [text-shadow:0_1px_8px_rgb(0_0_0/0.45)] sm:pb-12 md:items-start md:justify-center md:bg-gradient-to-r md:from-black/80 md:via-black/35 md:px-0 md:py-8 md:rtl:items-end">
                  {/* Text box: as wide as its text (≤40%), always 48px from the banner's left edge; text-start inside. */}
                  <div className="flex flex-col items-center gap-2 md:ml-12 md:w-fit md:max-w-[40%] md:items-start md:text-start">
                    {b.title && <h2 className="font-head text-[clamp(1.75rem,8vw,3.5rem)] leading-[1.1] md:text-[clamp(1.75rem,3.6vw,3.5rem)]">{b.title}</h2>}
                    {b.subtitle && <p className="line-clamp-2 max-w-xl text-base opacity-90 sm:text-lg">{b.subtitle}</p>}
                    {b.href && <span className="btn-primary mt-3 inline-flex min-h-11 items-center rounded-full px-7 text-sm [text-shadow:none]">{t("تسوّق الآن", "Shop now")}</span>}
                  </div>
                </div>
              )}
            </div>
          );
          return b.href ? (
            <a key={b.id} href={b.href} className="w-full shrink-0 snap-center">
              {inner}
            </a>
          ) : (
            <div key={b.id} className="w-full shrink-0 snap-center">
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
