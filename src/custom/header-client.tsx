"use client";

/**
 * OFFSIDE header islands: HeaderShell (transparent over the home hero → solid
 * with blur, + the yellow→orange progress line), MatchClock (scroll → 0'…90',
 * HT, FT), LangSwitch, and BenchMenu (mobile side sheet).
 * Scroll work: one passive listener per island, coalesced with rAF, writes to
 * the DOM directly (no React re-render per frame).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { CategoryNode } from "@/lib/catalog";
import { img } from "@/lib/images";
import { useT } from "@/lib/use-t";
import { groupTeams, initials, readableOn, versionNodes } from "./config";
import { Ring } from "./brand";

/** Calls fn(progress 0…1, scrollY) on scroll, at most once per frame. */
function useScroll(fn: (p: number, y: number) => void, enabled = true) {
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
      const y = window.scrollY;
      ref.current(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0, y);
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

export function HeaderShell({ children }: { children: ReactNode }) {
  const isHome = usePathname() === "/";
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useScroll((p, y) => {
    header.current?.setAttribute("data-solid", String(!isHome || y > 24));
    if (bar.current) bar.current.style.transform = `scaleX(${isHome ? p : 0})`;
  });
  return (
    <header ref={header} data-offside="" data-solid={String(!isHome)} className="ofs-header sticky top-0 z-40 text-chalk">
      {children}
      <div ref={bar} aria-hidden className="ofs-progress ofs-gradient-bg absolute inset-x-0 bottom-0 h-0.5" hidden={!isHome} />
    </header>
  );
}

/** Scroll progress as a match clock (home page only). */
export function MatchClock() {
  const t = useT();
  const isHome = usePathname() === "/";
  const out = useRef<HTMLSpanElement>(null);
  const last = useRef("");
  useScroll((p) => {
    const m = Math.round(p * 90);
    const label = m >= 90 ? "FT" : m === 45 ? "HT" : `${m}'`;
    if (label !== last.current && out.current) {
      last.current = label;
      out.current.textContent = label;
    }
  }, isHome);
  if (!isHome) return null;
  return (
    <span className="flex items-center gap-1.5 rounded-md border border-chalk/15 bg-pitch/60 px-2 py-1" dir="ltr" title={t("دقيقة المباراة", "Match minute")}>
      <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-kick" />
      <span ref={out} aria-hidden className="font-num min-w-[2.2ch] text-center text-sm leading-none text-signal">
        0&apos;
      </span>
    </span>
  );
}

/** Compact AR / EN switch (keeps path and query). */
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
      onClick={() => router.replace(`${pathname}${q ? `?${q}` : ""}`, { locale: other })}
      className={`font-head rounded-full border border-chalk/25 px-2.5 py-1 text-xs hover:border-signal hover:text-signal ${className}`}
      aria-label={other === "en" ? "English" : "العربية"}
    >
      {other === "en" ? "EN" : "ع"}
    </button>
  );
}

/* ───────────── Mobile menu: "the bench" ───────────── */

export function BenchMenu({ tree, storeName, showSale }: { tree: CategoryNode[]; storeName: string; showSale: boolean }) {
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

  return (
    <div className="lg:hidden">
      <button ref={opener} type="button" onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-chalk/10" aria-label={t("القائمة", "Menu")} aria-expanded={open}>
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h10M4 17h16" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={t("الدكّة", "The bench")}>
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <nav className="ofs-sheet relative flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-pitch text-chalk shadow-2xl">
            <div className="flex items-center justify-between border-b border-chalk/10 px-4 py-3">
              <span className="flex items-center gap-2">
                <Ring className="size-6" stroke={10} />
                <span className="font-head text-lg">{t("الدكّة", "The bench")}</span>
              </span>
              <button ref={closer} type="button" onClick={() => setOpen(false)} aria-label={t("إغلاق", "Close")} className="rounded-full p-2 hover:bg-chalk/10">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 p-4">
              {versions.map(({ node, version: v }, i) => (
                <Link
                  key={node.id}
                  href={`/c/${node.slug}`}
                  className={`relative flex min-h-24 flex-col justify-end overflow-hidden rounded-xl p-3 transition active:scale-[0.97] ${i === 0 ? "col-span-2" : ""}`}
                  style={{ background: v.color, color: v.ink }}
                >
                  <span aria-hidden className="font-num pointer-events-none absolute -top-3 end-1 text-7xl leading-none opacity-15">
                    {v.number}
                  </span>
                  <span className="font-num text-xs tracking-[0.2em]">{v.badge}</span>
                  <span className="font-head text-lg">{ar ? node.nameAr : node.nameEn}</span>
                  {v.price != null && <span className="font-num text-sm">{v.price}₪</span>}
                </Link>
              ))}
              {others.map((c) => (
                <Link key={c.id} href={`/c/${c.slug}`} className="font-head col-span-2 rounded-xl border border-chalk/15 p-3">
                  {ar ? c.nameAr : c.nameEn}
                </Link>
              ))}
            </div>

            <div className="flex gap-2 px-4">
              <Link href="/shop" className="font-head flex-1 rounded-lg border border-chalk/15 px-3 py-2.5 text-center text-sm">
                {t("كل المنتجات", "All products")}
              </Link>
              {showSale && (
                <Link href="/sale" className="font-head ofs-gradient-bg flex-1 rounded-lg px-3 py-2.5 text-center text-sm">
                  {t("العروض", "Sale")}
                </Link>
              )}
            </div>

            {teams.length > 0 && (
              <div className="p-4">
                <p className="font-num mb-2 text-xs tracking-[0.2em] text-grey2">{t("الفرق", "TEAMS")}</p>
                <ul className="divide-y divide-chalk/10">
                  {teams.map((team) => {
                    const name = ar ? team.nameAr : team.nameEn;
                    return (
                      <li key={team.key} className="flex items-center gap-3 py-2">
                        <TeamDot name={name} color={team.color} image={team.imageUrl} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{name}</span>
                          <span className="mt-1 flex flex-wrap gap-1">
                            {team.versions.map((tv) => (
                              <Link key={tv.slug} href={`/c/${tv.slug}`} className="font-num rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: tv.version.color, color: tv.version.ink }}>
                                {tv.version.badge}
                              </Link>
                            ))}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-auto flex items-center justify-between border-t border-chalk/10 p-4 text-sm">
              <span className="flex flex-col gap-2">
                <Link href="/account">{t("حسابي", "My account")}</Link>
                <Link href="/track">{t("تتبع طلبك", "Track your order")}</Link>
              </span>
              <LangSwitch />
            </div>
            <span className="sr-only">{storeName}</span>
          </nav>
        </div>
      )}
    </div>
  );
}

/** Team circle: category image, else accent color + initials. */
export function TeamDot({ name, color, image, size = "size-9 text-[11px]", px = 36 }: { name: string; color: string; image: string | null; size?: string; px?: number }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img(image, px * 2)} alt="" width={px} height={px} loading="lazy" className={`${size} shrink-0 rounded-full object-cover`} />;
  }
  return (
    <span aria-hidden className={`${size} font-head flex shrink-0 items-center justify-center rounded-full`} style={{ background: readableOn(color).bg, color: readableOn(color).ink }}>
      {initials(name)}
    </span>
  );
}
