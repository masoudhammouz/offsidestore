/**
 * Hero, calm: the logo ring (turning very slowly) holding the hero image — or
 * the logo emblem when none is set — then the title, one subtitle line, one
 * primary button and one text link. Fits in 70svh on phones.
 * The hero image is the LCP: preloaded with high priority, never faded in.
 */
import { preload } from "react-dom";
import type { ResolvedHero } from "@/lib/home-content";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { Ring } from "../brand";
import { LOGO_MARK_LARGE } from "../config";

// The image is 78% of the stage (stage: min(52vw, 28svh, 240px); 380px on lg).
const SIZES = "(min-width: 1024px) 300px, min(41vw, 190px)";
const WIDTHS = [240, 320, 480, 640];

export function Hero({ locale, hero, tagline }: { locale: string; hero: ResolvedHero | null; tagline: string }) {
  const t = tr(locale);
  const image = hero?.image ?? null;
  const title = hero?.title || t("البس فريقك", "Wear Your Club");
  const subtitle = hero?.subtitle || tagline || t("دفع عند الاستلام وتوصيل لكل المناطق", "Cash on delivery, delivered everywhere");
  const primary = hero?.primary ?? { text: t("تسوّق الآن", "Shop now"), href: `/${locale}/shop` };
  const secondary = hero?.secondary ?? { text: t("اختار فريقك", "Pick your team"), href: "#teams" };

  if (image) {
    preload(img(image, 480), { as: "image", fetchPriority: "high", imageSrcSet: srcSet(image, WIDTHS), imageSizes: SIZES });
  }

  return (
    <section className="bg-page">
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-16">
        <div className="flex justify-center lg:order-last">
          <div className="relative aspect-square w-[min(52vw,28svh,240px)] lg:w-[380px]">
            {image ? (
              <>
                <Ring className="ofs-spin-slow absolute inset-0 h-full w-full" stroke={4} />
                <div className="absolute inset-[11%] overflow-hidden rounded-full bg-plate">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(image, 480)} srcSet={srcSet(image, WIDTHS)} sizes={SIZES} alt={hero?.title || ""} width={480} height={480} fetchPriority="high" decoding="async" className="h-full w-full object-cover" />
                </div>
              </>
            ) : (
              // No hero image yet: the logo emblem (it has its own ring).
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO_MARK_LARGE} alt="" width={640} height={640} fetchPriority="high" className="h-full w-full" />
            )}
          </div>
        </div>

        <div className="text-center lg:text-start">
          <h1 className="font-head text-[clamp(2.25rem,9vw,4.25rem)] leading-[1.05] text-fg">{title}</h1>
          {subtitle && <p className="mx-auto mt-3 line-clamp-2 max-w-md text-base text-muted lg:mx-0">{subtitle}</p>}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start">
            <a href={primary.href} className="btn-primary inline-flex min-h-12 items-center rounded-full px-8 text-base">
              {primary.text}
            </a>
            <a href={secondary.href} className="inline-flex min-h-11 items-center text-base font-medium text-fg underline decoration-fg/30 decoration-2 underline-offset-4 transition-colors hover:decoration-fg">
              {secondary.text}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
