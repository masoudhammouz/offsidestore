/**
 * STORE SLOT — footer as the players' tunnel: navy → black gradient, a
 * «FULL TIME» whistle line, versions, info pages, contact/social, exchange
 * policy and delivery (from settings / static pages), and the logo.
 */
import { Suspense, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { FooterProps } from "@/core/custom-types";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { waLink } from "@/lib/utils";
import { Logo, PitchLines } from "./brand";
import { versionNodes } from "./config";
import { LangSwitch } from "./header-client";

export function Footer({ locale, storeName: name, tagline, categories: tree, pages, settings: s }: FooterProps) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  const days = s.exchangeDays ?? 1;
  const exchangePage = pages.find((p) => p.slug === "exchange-policy");
  const deliveryPage = pages.find((p) => p.slug === "delivery");
  const socials = [
    { href: s.instagramUrl, label: "Instagram" },
    { href: s.facebookUrl, label: "Facebook" },
    { href: s.tiktokUrl, label: "TikTok" },
  ].filter((x): x is { href: string; label: string } => !!x.href);

  return (
    <footer className="ofs-tunnel relative mt-16 overflow-hidden text-chalk">
      <div className="ofs-divider" aria-hidden />
      <PitchLines className="pointer-events-none absolute inset-0 h-full w-full" opacity={0.06} />

      {/* Whistle line */}
      <div className="relative mx-auto flex max-w-7xl items-center gap-4 px-4 pt-10 sm:px-6">
        <span aria-hidden className="h-px flex-1 bg-chalk/15" />
        <p className="flex items-center gap-3">
          <svg viewBox="0 0 32 20" className="h-5 w-8 text-signal" fill="currentColor" aria-hidden>
            <path d="M11 3h19a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-6.5A9 9 0 1 1 11 3Zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" />
          </svg>
          <span className="font-num text-2xl tracking-[0.15em] sm:text-3xl" dir="ltr">
            FULL TIME
          </span>
        </p>
        <span aria-hidden className="h-px flex-1 bg-chalk/15" />
      </div>
      <p className="relative mt-2 text-center text-sm text-grey1">{t("شكراً إنك لبست فريقك معنا", "Thanks for wearing your club with us")}</p>

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo logoUrl={s.logoUrl} name={name} className="h-12 w-auto" />
          {tagline && <p className="text-sm text-grey1">{tagline}</p>}
          <ul className="space-y-1.5 text-sm text-grey1">
            <li>💵 {t("الدفع عند الاستلام", "Cash on delivery")}</li>
            <li>
              🔁{" "}
              {exchangePage ? (
                <Link href={`/p/${exchangePage.slug}`} className="underline-offset-2 hover:text-signal hover:underline">
                  {t(`تبديل خلال ${days === 1 ? "يوم" : `${days} أيام`} من الاستلام`, `Exchange within ${days} day${days === 1 ? "" : "s"} of delivery`)}
                </Link>
              ) : (
                t(`تبديل خلال ${days === 1 ? "يوم" : `${days} أيام`} من الاستلام`, `Exchange within ${days} day${days === 1 ? "" : "s"} of delivery`)
              )}
            </li>
            <li>
              🚚{" "}
              {deliveryPage ? (
                <Link href={`/p/${deliveryPage.slug}`} className="underline-offset-2 hover:text-signal hover:underline">
                  {t("توصيل لكل المناطق", "Delivery to all areas")}
                </Link>
              ) : (
                t("توصيل لكل المناطق", "Delivery to all areas")
              )}
            </li>
          </ul>
        </div>

        <FooterCol title={t("النسخ", "Versions")}>
          {versions.map(({ node }) => (
            <li key={node.id}>
              <Link href={`/c/${node.slug}`} className="hover:text-signal">
                {pick(node, "name", locale)}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/shop" className="hover:text-signal">
              {t("كل المنتجات", "All products")}
            </Link>
          </li>
        </FooterCol>

        <FooterCol title={t("معلومات", "Info")}>
          {pages.map((p) => (
            <li key={p.slug}>
              <Link href={`/p/${p.slug}`} className="hover:text-signal">
                {p.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/track" className="hover:text-signal">
              {t("تتبع طلبك", "Track your order")}
            </Link>
          </li>
          <li>
            <Link href="/account" className="hover:text-signal">
              {t("حسابي", "My account")}
            </Link>
          </li>
        </FooterCol>

        <FooterCol title={t("تواصل معنا", "Contact us")}>
          {s.whatsapp && (
            <li>
              <a href={waLink(s.whatsapp)} target="_blank" rel="noopener" className="hover:text-signal">
                WhatsApp
              </a>
            </li>
          )}
          {s.phone && (
            <li>
              <a href={`tel:${s.phone}`} dir="ltr" className="hover:text-signal">
                {s.phone}
              </a>
            </li>
          )}
          {s.email && (
            <li>
              <a href={`mailto:${s.email}`} className="hover:text-signal">
                {s.email}
              </a>
            </li>
          )}
          {socials.length > 0 && (
            <li className="flex flex-wrap gap-2 pt-1">
              {socials.map((x) => (
                <a key={x.label} href={x.href} target="_blank" rel="noopener" className="font-head rounded-full border border-chalk/20 px-3 py-1 text-xs hover:border-signal hover:text-signal">
                  {x.label}
                </a>
              ))}
            </li>
          )}
          <li className="pt-2">
            <Suspense>
              <LangSwitch />
            </Suspense>
          </li>
        </FooterCol>
      </div>

      <p className="relative border-t border-chalk/10 py-4 text-center text-xs text-grey2">
        © {new Date().getFullYear()} {name}
      </p>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-head mb-3 text-base text-signal">{title}</p>
      <ul className="space-y-2 text-sm text-grey1">{children}</ul>
    </div>
  );
}
