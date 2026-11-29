/**
 * STORE SLOT — simple footer: logo + tagline + policies (COD, exchange window
 * from settings, delivery zones), versions, info pages, contact and social.
 */
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { FooterProps } from "@/core/custom-types";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { waLink } from "@/lib/utils";
import { Logo } from "./brand";
import { versionNodes } from "./config";
import { exchangeText, zonesText } from "./policy";

export function Footer({ locale, storeName: name, tagline, categories: tree, pages, zones, exchangeDays, settings: s }: FooterProps) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  const exchange = exchangeText(exchangeDays, t);
  const exchangePage = pages.find((p) => p.slug === "exchange-policy");
  const deliveryPage = pages.find((p) => p.slug === "delivery");
  const socials = [
    { href: s.instagramUrl, label: "Instagram" },
    { href: s.facebookUrl, label: "Facebook" },
    { href: s.tiktokUrl, label: "TikTok" },
  ].filter((x): x is { href: string; label: string } => !!x.href);
  const link = "underline-offset-4 hover:text-fg hover:underline";

  return (
    <footer className="mt-12 border-t border-line bg-surface text-fg">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo logoUrl={s.logoUrl} name={name} className="h-10 w-auto" wordmark="text-lg" />
          {tagline && <p className="text-sm text-muted">{tagline}</p>}
          <ul className="space-y-1.5 text-sm text-muted">
            <li>{t("الدفع عند الاستلام", "Cash on delivery")}</li>
            <li>
              {exchangePage ? (
                <Link href={`/p/${exchangePage.slug}`} className={link}>
                  {exchange}
                </Link>
              ) : (
                exchange
              )}
            </li>
            <li>
              {deliveryPage ? (
                <Link href={`/p/${deliveryPage.slug}`} className={link}>
                  {t("توصيل لكل المناطق", "Delivery to all areas")}
                </Link>
              ) : (
                t("توصيل لكل المناطق", "Delivery to all areas")
              )}
              {zones.length > 0 && <span className="mt-1 block text-xs">{zonesText(zones, s.currencyCode, locale)}</span>}
            </li>
          </ul>
        </div>

        <Col title={t("النسخ", "Versions")}>
          {versions.map(({ node }) => (
            <li key={node.id}>
              <Link href={`/c/${node.slug}`} className={link}>
                {pick(node, "name", locale)}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/shop" className={link}>
              {t("كل المنتجات", "All products")}
            </Link>
          </li>
        </Col>

        <Col title={t("معلومات", "Info")}>
          {pages.map((p) => (
            <li key={p.slug}>
              <Link href={`/p/${p.slug}`} className={link}>
                {p.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/track" className={link}>
              {t("تتبع طلبك", "Track your order")}
            </Link>
          </li>
          <li>
            <Link href="/account" className={link}>
              {t("حسابي", "My account")}
            </Link>
          </li>
        </Col>

        <Col title={t("تواصل معنا", "Contact us")}>
          {s.whatsapp && (
            <li>
              <a href={waLink(s.whatsapp)} target="_blank" rel="noopener" className={link}>
                WhatsApp
              </a>
            </li>
          )}
          {s.phone && (
            <li>
              <a href={`tel:${s.phone}`} dir="ltr" className={link}>
                {s.phone}
              </a>
            </li>
          )}
          {s.email && (
            <li>
              <a href={`mailto:${s.email}`} className={link}>
                {s.email}
              </a>
            </li>
          )}
          {socials.length > 0 && (
            <li className="flex flex-wrap gap-2 pt-1">
              {socials.map((x) => (
                <a key={x.label} href={x.href} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center rounded-full border border-line px-3 text-xs transition-colors hover:border-fg hover:text-fg">
                  {x.label}
                </a>
              ))}
            </li>
          )}
        </Col>
      </div>

      <p className="border-t border-line py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {name}
      </p>
    </footer>
  );
}

function Col({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-head mb-3 text-base text-fg">{title}</p>
      <ul className="space-y-2 text-sm text-muted">{children}</ul>
    </div>
  );
}
