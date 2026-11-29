/**
 * Kickoff hero. Black, chalk pitch lines draw themselves (≤ 1.15 s), the logo
 * ring turns slowly and the admin's hero image floats inside it (light
 * parallax on desktop). Mobile: image on top, title below, within 85svh.
 * The hero image is the LCP: preloaded with high priority; nothing hides it
 * (no opacity-from-0 animation on it).
 */
import { preload } from "react-dom";
import type { ResolvedHero } from "@/lib/home-content";
import { img, srcSet } from "@/lib/images";
import { tr } from "@/lib/t";
import { PitchLines, Ring } from "../brand";
import { LOGO_MARK_LARGE } from "../config";
import { HeroParallax } from "./hero-client";

// The image is 78% of the stage (stage: min(74vw, 42svh, 340px); 460px on lg).
const SIZES = "(min-width: 1024px) 360px, min(58vw, 270px)";
const WIDTHS = [320, 480, 640, 800];

export function Hero({ locale, hero, tagline }: { locale: string; hero: ResolvedHero | null; tagline: string }) {
  const t = tr(locale);
  const image = hero?.image ?? null;
  const title = hero?.title || t("البس فريقك", "Wear Your Club");
  const subtitle = hero?.subtitle || tagline || t("قمصان الأندية والمنتخبات، دفع عند الاستلام وتوصيل لكل المناطق", "Club and national team shirts. Cash on delivery, delivered everywhere");
  const primary = hero?.primary ?? { text: t("تسوّق الآن", "Shop now"), href: `/${locale}/shop` };
  const secondary = hero?.secondary ?? { text: t("اختار فريقك", "Pick your team"), href: "#teams" };

  if (image) {
    preload(img(image, 640), { as: "image", fetchPriority: "high", imageSrcSet: srcSet(image, WIDTHS), imageSizes: SIZES });
  }

  return (
    <section className="relative -mt-16 overflow-hidden bg-pitch pt-16">
      <PitchLines draw className="absolute inset-0 h-full w-full" opacity={0.14} />
      <div aria-hidden className="ofs-stripes absolute inset-y-0 end-0 w-1/3 opacity-60" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-5 px-4 pb-10 pt-2 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-16">
        {/* Stage: ring + floating image (first on mobile, end column on desktop) */}
        <HeroParallax className="flex justify-center lg:order-last">
          <div className="relative aspect-square w-[min(74vw,42svh,340px)] lg:w-[460px]">
            <div aria-hidden className="ofs-hero-glow absolute -inset-[12%]" />
            {image ? (
              <>
                <Ring className="ofs-spin-slow absolute inset-0 h-full w-full" stroke={5} />
                <div className="ofs-float absolute inset-[11%] overflow-hidden rounded-full bg-navy shadow-[0_20px_60px_-20px_rgb(0_0_0/0.9)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img(image, 640)}
                    srcSet={srcSet(image, WIDTHS)}
                    sizes={SIZES}
                    alt={hero?.title || ""}
                    width={640}
                    height={640}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </>
            ) : (
              // No hero image yet: the logo emblem (it has its own ring) floats instead.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO_MARK_LARGE} alt="" width={640} height={640} fetchPriority="high" className="ofs-float relative h-full w-full" />
            )}
          </div>
        </HeroParallax>

        <div className="text-center lg:text-start">
          <p className="font-num mb-2 text-sm tracking-[0.3em] text-signal" dir="ltr">
            MATCHDAY · 90&apos;
          </p>
          <h1 className="font-head text-[clamp(2.6rem,11vw,5.5rem)] leading-[1.02] text-chalk">{title}</h1>
          <span aria-hidden className="ofs-gradient-bg mx-auto mt-4 block h-1.5 w-24 rounded-full lg:mx-0" />
          {subtitle && <p className="mx-auto mt-4 max-w-md text-base text-grey1 sm:text-lg lg:mx-0">{subtitle}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href={primary.href} className="btn-primary rounded-full px-7 py-3 text-base">
              {primary.text}
            </a>
            <a href={secondary.href} className="btn-secondary rounded-full px-7 py-3 text-base">
              {secondary.text}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
