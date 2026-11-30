"use client";

/**
 * OFFSIDE header islands: MatchClock + ScrollLine (home only), Menu (side
 * sheet: versions, teams, account, language), LangSwitch, and TeamDot
 * (shared with the home team strip).
 * Scroll work: one passive listener per island, coalesced with rAF, writing to
 * the DOM directly (no React re-render per frame).
 */
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { rememberLocaleChoice } from "@/i18n/routing";
import type { CategoryNode } from "@/lib/catalog";
import { img } from "@/lib/images";
import { useT } from "@/lib/use-t";
import { groupTeams, initials, readableOn, versionNodes } from "./config";

/** Calls fn(progress 0…1) on scroll, at most once per frame. */
function useScrollProgress(fn: (p: number) => void, enabled: boolean) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled]);
}

/** Home only: scroll progress as a match clock, 0' → 90' (HT at 45', FT at the end). A small quiet pill. */
export function MatchClock() {
  const t = useT();
  const isHome = usePathname() === "/";
  const out = useRef<HTMLSpanElement>(null);
  const last = useRef("");
  useScrollProgress((p) => {
    const m = Math.round(p * 90);
    const label = m >= 90 ? "FT" : m === 45 ? "HT" : `${m}'`;
    if (label !== last.current && out.current) {
      last.current = label;
      out.current.textContent = label;
    }
  }, isHome);
  if (!isHome) return null;
  return (
    <span className="me-1 inline-flex h-7 min-w-11 items-center justify-center rounded-full border border-line px-2 text-xs font-bold text-muted tabular-nums" dir="ltr" title={t("دقيقة المباراة", "Match minute")}>
      <span ref={out} aria-hidden>
        0&apos;
      </span>
    </span>
  );
}

/** Home only: a 2 px, low-opacity yellow→orange line under the header that fills with scroll (inline-start → end). */
export function ScrollLine() {
  const isHome = usePathname() === "/";
  const bar = useRef<HTMLDivElement>(null);
  useScrollProgress((p) => {
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
  }, isHome);
  if (!isHome) return null;
  return <div ref={bar} aria-hidden className="ofs-progress absolute inset-x-0 -bottom-px h-0.5" />;
}

/** Language switch (keeps path and query): «English» / «العربية». */
export function LangSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams();
  const other = locale === "ar" ? "en" : "ar";
  const q = search.toString();
  return (
    <button
      type="button"
      lang={other}
      onClick={() => {
        rememberLocaleChoice(other);
        router.replace(`${pathname}${q ? `?${q}` : ""}`, { locale: other });
      }}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-fg ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
      </svg>
      {other === "en" ? "English" : "العربية"}
    </button>
  );
}

/** Menu button + side sheet (all widths). Focus moves in, Escape closes, body scroll locks. */
export function Menu({ tree, storeName, showSale }: { tree: CategoryNode[]; storeName: string; showSale: boolean }) {
  const t = useT();
  const locale = useLocale();
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const versions = versionNodes(tree);
  const teams = groupTeams(tree);
  // Top-level categories that aren't one of the 5 versions (if the owner adds any).
  const others = tree.filter((c) => !versions.some((v) => v.node.id === c.id));

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the sheet after navigation
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const btn = opener.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  const row = "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors hover:bg-fg/5";

  return (
    <>
      <button ref={opener} type="button" onClick={() => setOpen(true)} className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-fg/5" aria-label={t("القائمة", "Menu")} aria-expanded={open}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={t("القائمة", "Menu")}>
          <div className="ofs-sheet absolute inset-0 bg-[var(--ofs-overlay)]" onClick={() => setOpen(false)} />
          <nav className="ofs-sheet relative flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-e border-line bg-page text-fg shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-2">
              <span className="font-head text-lg">{t("القائمة", "Menu")}</span>
              <button ref={closer} type="button" onClick={() => setOpen(false)} aria-label={t("إغلاق", "Close")} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-fg/5">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <ul className="p-2">
              {versions.map(({ node, version: v }) => (
                <li key={node.id}>
                  <Link href={`/c/${node.slug}`} className={row}>
                    <span className="font-head w-[4.75rem] shrink-0 rounded px-1.5 py-0.5 text-center text-[10px] tracking-wider" style={{ background: v.color, color: v.ink }}>
                      {v.badge}
                    </span>
                    <span className="flex-1 font-medium">{ar ? node.nameAr : node.nameEn}</span>
                    {v.price != null && <span className="text-muted">{v.price}₪</span>}
                  </Link>
                </li>
              ))}
              {others.map((c) => (
                <li key={c.id}>
                  <Link href={`/c/${c.slug}`} className={`${row} font-medium`}>
                    {ar ? c.nameAr : c.nameEn}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop" className={`${row} font-medium`}>
                  {t("كل المنتجات", "All products")}
                </Link>
              </li>
              {showSale && (
                <li>
                  <Link href="/sale" className={`${row} font-medium text-kick-ink`}>
                    {t("العروض", "Sale")}
                  </Link>
                </li>
              )}
            </ul>

            {teams.length > 0 && (
              <div className="border-t border-line p-2">
                <p className="px-3 pt-2 pb-1 text-xs text-muted">{t("الفرق", "Teams")}</p>
                <ul>
                  {teams.map((team) => {
                    const name = ar ? team.nameAr : team.nameEn;
                    return (
                      <li key={team.key} className="flex items-center gap-3 px-3 py-1.5">
                        <TeamDot name={name} color={team.color} image={team.imageUrl} size="size-8 text-[10px]" px={32} />
                        <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
                        <span className="flex shrink-0 gap-1">
                          {team.versions.map((tv) => (
                            <Link
                              key={tv.slug}
                              href={`/c/${tv.slug}`}
                              aria-label={`${name} — ${ar ? tv.version.labelAr : tv.version.labelEn}`}
                              className="font-head flex min-h-8 items-center gap-1 rounded border border-line px-1.5 text-[10px] tracking-wider text-muted transition-colors hover:border-fg hover:text-fg"
                            >
                              <span aria-hidden className="size-1.5 rounded-full" style={{ background: tv.version.color }} />
                              {tv.version.badge}
                            </Link>
                          ))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-auto space-y-1 border-t border-line p-2">
              <Link href="/account" className={row}>
                {t("حسابي", "My account")}
              </Link>
              <Link href="/track" className={row}>
                {t("تتبع طلبك", "Track your order")}
              </Link>
              <div className="px-3 pt-2 pb-3">
                <LangSwitch />
              </div>
            </div>
            <span className="sr-only">{storeName}</span>
          </nav>
        </div>
      )}
    </>
  );
}

/** Team circle: category image, else accent color + initials. */
export function TeamDot({ name, color, image, size = "size-9 text-[11px]", px = 36 }: { name: string; color: string; image: string | null; size?: string; px?: number }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img(image, px * 2)} alt="" width={px} height={px} loading="lazy" className={`${size} shrink-0 rounded-full object-cover`} />;
  }
  const { bg, ink } = readableOn(color);
  return (
    <span aria-hidden className={`${size} font-head flex shrink-0 items-center justify-center rounded-full`} style={{ background: bg, color: ink }}>
      {initials(name)}
    </span>
  );
}
