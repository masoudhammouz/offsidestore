"use client";

/**
 * Countdown (only when set in admin → Home page): event name, DD:HH:MM:SS and
 * a button. Ticks once a second by writing the digits straight into the DOM
 * (no React re-render); hides itself when the time is up.
 */
import { useEffect, useRef } from "react";
import type { ResolvedCountdown } from "@/lib/home-content";
import { useT } from "@/lib/use-t";

const UNITS = [
  { ar: "يوم", en: "Days", he: "ימים", div: 86400, mod: Infinity },
  { ar: "ساعة", en: "Hrs", he: "שעות", div: 3600, mod: 24 },
  { ar: "دقيقة", en: "Min", he: "דקות", div: 60, mod: 60 },
  { ar: "ثانية", en: "Sec", he: "שניות", div: 1, mod: 60 },
];

export function Scoreboard({ countdown, fallbackTitle }: { countdown: ResolvedCountdown; fallbackTitle: string }) {
  const t = useT();
  const root = useRef<HTMLElement>(null);
  const cells = useRef<(HTMLSpanElement | null)[]>([]);
  const end = new Date(countdown.endsAt).getTime();

  useEffect(() => {
    let id = 0;
    const tick = () => {
      const left = Math.floor((end - Date.now()) / 1000);
      if (left <= 0) {
        root.current?.setAttribute("hidden", "");
        window.clearInterval(id);
        return;
      }
      UNITS.forEach((u, i) => {
        const text = String(Math.floor(left / u.div) % u.mod).padStart(2, "0");
        const el = cells.current[i];
        if (el && el.textContent !== text) el.textContent = text;
      });
    };
    tick();
    id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [end]);

  return (
    <section ref={root} className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12" aria-labelledby="ofs-countdown">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-card px-4 py-6 text-center sm:flex-row sm:justify-between sm:text-start">
        <h2 id="ofs-countdown" className="font-head text-xl text-fg">
          {countdown.title || fallbackTitle}
        </h2>
        <div className="flex items-start gap-2" dir="ltr" role="timer" aria-label={t("الوقت المتبقي", "Time left", "הזמן שנותר")}>
          {UNITS.map((u, i) => (
            <div key={u.en} className="flex flex-col items-center">
              <span
                ref={(el) => {
                  cells.current[i] = el;
                }}
                className="font-head min-w-[2.6ch] rounded-lg bg-page px-2 py-1 text-2xl text-fg tabular-nums"
              >
                --
              </span>
              <span className="mt-1 text-[11px] text-muted">{t(u.ar, u.en, u.he)}</span>
            </div>
          ))}
        </div>
        {countdown.href && (
          <a href={countdown.href} className="btn-primary inline-flex min-h-11 items-center rounded-full px-6 text-sm">
            {t("لا تفوّتها", "Don't miss it", "אל תפספסו")}
          </a>
        )}
      </div>
    </section>
  );
}
