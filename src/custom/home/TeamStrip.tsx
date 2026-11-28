"use client";

/**
 * «اختار فريقك» — horizontal, draggable, scroll-snap strip of team circles
 * (grouped across versions). A team in one version links straight to it; a
 * team in several opens a small sheet: "Barcelona: نسخة لاعب · اقتصادية …".
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useT } from "@/lib/use-t";
import { TeamDot } from "../header-client";

export type StripTeam = {
  key: string;
  name: string;
  color: string;
  imageUrl: string | null;
  versions: { slug: string; badge: string; label: string; color: string; ink: string; price: number | null; productCount: number }[];
};

export function TeamStrip({ teams }: { teams: StripTeam[] }) {
  const t = useT();
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<StripTeam | null>(null);
  const moved = useRef(false);

  // Mouse drag-to-scroll (touch already scrolls natively).
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let down = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved.current = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) {
        moved.current = true;
        el.style.scrollSnapType = "none";
      }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.style.scrollSnapType = "";
    };
    // A drag must not end in a click on the team under the pointer.
    const onClick = (e: MouseEvent) => {
      if (moved.current) {
        e.preventDefault();
        e.stopPropagation();
        moved.current = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const item = (team: StripTeam) => (
    <>
      <span className="rounded-full p-[3px] ring-2 ring-chalk/10 transition group-hover:ring-signal group-focus-visible:ring-signal">
        <TeamDot name={team.name} color={team.color} image={team.imageUrl} size="size-[68px] text-base" px={68} />
      </span>
      <span className="mt-2 line-clamp-2 w-20 text-center text-xs font-medium leading-tight text-chalk">{team.name}</span>
      <span aria-hidden className="mt-1 flex gap-1">
        {team.versions.map((v) => (
          <span key={v.slug} className="size-1.5 rounded-full" style={{ background: v.color }} />
        ))}
      </span>
    </>
  );

  return (
    <>
      <ul ref={list} className="ofs-noscroll flex cursor-grab snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 select-none active:cursor-grabbing sm:px-6">
        {teams.map((team) => (
          <li key={team.key} className="shrink-0 snap-start">
            {team.versions.length === 1 ? (
              <Link href={`/c/${team.versions[0].slug}`} draggable={false} className="group flex flex-col items-center rounded-xl p-1">
                {item(team)}
              </Link>
            ) : (
              <button type="button" onClick={() => setOpen(team)} className="group flex flex-col items-center rounded-xl p-1" aria-haspopup="dialog">
                {item(team)}
              </button>
            )}
          </li>
        ))}
      </ul>
      {open && <VersionSheet team={open} onClose={() => setOpen(null)} closeLabel={t("إغلاق", "Close")} countLabel={(n) => t(`${n} موديل`, `${n} style${n === 1 ? "" : "s"}`)} />}
    </>
  );
}

function VersionSheet({ team, onClose, closeLabel, countLabel }: { team: StripTeam; onClose: () => void; closeLabel: string; countLabel: (n: number) => string }) {
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="ofs-team-sheet">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="ofs-motion-fade relative w-full max-w-md animate-[ofs-fade-up_.25s_ease-out] rounded-t-3xl border-t border-chalk/10 bg-surface p-5 pb-8 text-chalk sm:rounded-3xl sm:border">
        <div className="mb-4 flex items-center gap-3">
          <TeamDot name={team.name} color={team.color} image={team.imageUrl} size="size-12 text-sm" px={48} />
          <h3 id="ofs-team-sheet" className="font-head flex-1 text-2xl">
            {team.name}
          </h3>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="rounded-full p-2 hover:bg-chalk/10">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ul className="space-y-2">
          {team.versions.map((v, i) => (
            <li key={v.slug}>
              <Link
                ref={i === 0 ? first : undefined}
                href={`/c/${v.slug}`}
                className="flex items-center gap-3 rounded-xl border border-chalk/10 bg-pitch/60 p-3 transition hover:border-[var(--v)]"
                style={{ ["--v" as string]: v.color }}
              >
                <span className="font-num rounded px-2 py-0.5 text-xs tracking-wider" style={{ background: v.color, color: v.ink }}>
                  {v.badge}
                </span>
                <span className="font-head flex-1">{v.label}</span>
                <span className="text-xs text-grey2">{countLabel(v.productCount)}</span>
                {v.price != null && <span className="font-num text-lg text-signal">{v.price}₪</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
