/**
 * STORE SLOT — OFFSIDE header, calm: solid background, menu, logo, (desktop:
 * version links with teams on hover), then the match clock (home only), theme
 * toggle, search, account (sm+) and cart (data-cart-icon from core
 * HeaderActions). Language: globe + code from 640 px (the template's
 * LanguageMenu, next to the theme toggle), the three languages in the menu. Home only: a 2 px,
 * low-opacity progress line under the header. Nothing else moves here.
 */
import { preconnect } from "react-dom";
import { Link } from "@/i18n/navigation";
import type { HeaderProps } from "@/core/custom-types";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { HeaderActions } from "@/components/store/header-client";
import { LanguageMenu } from "@/components/store/language-menu";
import { Logo } from "./brand";
import { teamKey, versionNodes } from "./config";
import { MatchClock, Menu, ScrollLine } from "./header-client";

export function Header({ locale, storeName: name, logoUrl, categories: tree, showSale, themeToggle }: HeaderProps) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  // Product/hero images come from Cloudinary: open that connection while the HTML streams.
  preconnect("https://res.cloudinary.com");
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page text-fg">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-1">
          <Menu tree={tree} storeName={name} showSale={showSale} />
          <Link href="/" className="flex items-center" aria-label={name}>
            <Logo logoUrl={logoUrl} name={name} className="h-8 w-auto" wordmark="hidden text-base min-[400px]:inline sm:text-lg" priority />
          </Link>
        </div>

        <nav aria-label={t("النسخ", "Versions", "גרסאות")} className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {versions.map(({ node }) => (
            <div key={node.id} className="group relative">
              <Link href={`/c/${node.slug}`} className="block rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-fg/5">
                {pick(node, "name", locale)}
              </Link>
              {node.children.length > 0 && (
                <div className="invisible absolute start-0 top-full z-10 min-w-56 rounded-xl border border-line bg-surface p-2 opacity-0 shadow-lg transition-opacity duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {node.children.map((ch) => (
                    <Link key={ch.id} href={`/c/${ch.slug}`} data-team={teamKey(ch.slug, node.slug)} className="block rounded-lg px-3 py-2 text-sm hover:bg-fg/5">
                      {pick(ch, "name", locale)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {showSale && (
            <Link href="/sale" className="rounded-lg px-3 py-2 text-sm font-medium text-kick-ink hover:bg-fg/5">
              {t("العروض", "Sale")}
            </Link>
          )}
        </nav>

        <div className="flex items-center">
          <MatchClock />
          <LanguageMenu />
          {themeToggle}
          <HeaderActions />
        </div>
      </div>
      <ScrollLine />
    </header>
  );
}
