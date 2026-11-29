/**
 * STORE SLOT — OFFSIDE header: logo, version nav (teams in a dropdown), match
 * clock (home only), search, account, cart (data-cart-icon from core
 * HeaderActions) and language switch. Transparent over the home hero, solid +
 * blur once you scroll (HeaderShell).
 */
import { Suspense } from "react";
import { preconnect } from "react-dom";
import { Link } from "@/i18n/navigation";
import type { HeaderProps } from "@/core/custom-types";
import { pick } from "@/lib/localized";
import { tr } from "@/lib/t";
import { HeaderActions } from "@/components/store/header-client";
import { Logo } from "./brand";
import { teamKey, versionNodes } from "./config";
import { BenchMenu, HeaderShell, LangSwitch, MatchClock } from "./header-client";

export function Header({ locale, storeName: name, logoUrl, categories: tree, showSale }: HeaderProps) {
  const t = tr(locale);
  const versions = versionNodes(tree);
  // Product/hero images come from Cloudinary: open that connection while the HTML streams.
  preconnect("https://res.cloudinary.com");
  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-2 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-1">
          <BenchMenu tree={tree} storeName={name} showSale={showSale} />
          <Link href="/" className="flex items-center" aria-label={name}>
            <Logo logoUrl={logoUrl} name={name} className="h-9 w-auto sm:h-10" wordmark="hidden text-lg min-[400px]:inline sm:text-xl" priority />
          </Link>
        </div>

        <nav aria-label={t("النسخ", "Versions")} className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {versions.map(({ node, version: v }) => (
            <div key={node.id} className="group relative">
              <Link href={`/c/${node.slug}`} className="font-head flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-chalk/10">
                <span aria-hidden className="size-2 rounded-full" style={{ background: v.color }} />
                {pick(node, "name", locale)}
              </Link>
              {node.children.length > 0 && (
                <div className="invisible absolute start-0 top-full z-10 grid min-w-56 grid-cols-1 rounded-xl border border-chalk/10 bg-surface p-2 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {node.children.map((ch) => (
                    <Link key={ch.id} href={`/c/${ch.slug}`} data-team={teamKey(ch.slug, node.slug)} className="block rounded-lg px-3 py-2 text-sm hover:bg-chalk/10">
                      {pick(ch, "name", locale)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {showSale && (
            <Link href="/sale" className="font-head rounded-lg px-3 py-2 text-sm text-kick hover:bg-chalk/10">
              {t("العروض", "Sale")}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <MatchClock />
          <HeaderActions />
          <Suspense>
            <LangSwitch className="hidden sm:inline-flex" />
          </Suspense>
        </div>
      </div>
    </HeaderShell>
  );
}
