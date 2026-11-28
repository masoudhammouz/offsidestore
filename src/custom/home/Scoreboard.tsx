"use client";

/**
 * Countdown as a stadium scoreboard: event name + DD:HH:MM:SS in huge Anton
 * digits + a button. Ticks once a second by writing the digits straight into
 * the DOM (no React re-render); hides itself when the time is up.
 */
import { useEffect, useRef } from "react";
import type { ResolvedCountdown } from "@/lib/home-content";
import { img } from "@/lib/images";
import { useT } from "@/lib/use-t";

const UNITS = [
  { ar: "يوم", en: "Days", div: 86400, mod: Infinity },
  { ar: "ساعة", en: "Hrs", div: 3600, mod: 24 },
  { ar: "دقيقة", en: "Min", div: 60, mod: 60 },
  { ar: "ثانية", en: "Sec", div: 1, mod: 60 },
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
        const v = Math.floor(left / u.div) % u.mod;
        const el = cells.current[i];
        const text = String(v).padStart(2, "0");
        if (el && el.textContent !== text) el.textContent = text;
      });
    };
    tick();
    id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [end]);

  const title = countdown.title || fallbackTitle;
  return (
    <section ref={root} className="ofs-reveal mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="ofs-countdown">
      <div className="relative overflow-hidden rounded-3xl border border-chalk/10 bg-navy">
        {countdown.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(countdown.image, 1400)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        )}
        <div aria-hidden className="ofs-stripes absolute inset-0" />
        <div className="relative flex flex-col items-center gap-5 px-4 py-8 text-center sm:py-10">
          <p className="font-num flex items-center gap-2 text-xs tracking-[0.3em] text-signal" dir="ltr">
            <span className="size-2 animate-pulse rounded-full bg-kick" /> KICK-OFF IN
          </p>
          <h2 id="ofs-countdown" className="font-head text-2xl text-chalk sm:text-4xl">
            {title}
          </h2>
          <div className="flex items-start gap-1.5 sm:gap-3" dir="ltr" role="timer" aria-label={t("الوقت المتبقي", "Time left")}>
            {UNITS.map((u, i) => (
              <div key={u.en} className="flex items-start gap-1.5 sm:gap-3">
                {i > 0 && (
                  <span aria-hidden className="font-num pt-2 text-3xl text-chalk/40 sm:text-6xl">
                    :
                  </span>
                )}
                <div className="flex flex-col items-center">
                  <span
                    ref={(el) => {
                      cells.current[i] = el;
                    }}
                    className="font-num min-w-[2ch] rounded-lg bg-pitch/80 px-2 py-1 text-[2.6rem] leading-none text-signal tabular-nums shadow-[inset_0_0_0_1px_rgb(255_227_0/0.15)] sm:px-3 sm:text-7xl"
                  >
                    --
                  </span>
                  <span className="mt-1.5 text-[11px] text-grey1">{t(u.ar, u.en)}</span>
                </div>
              </div>
            ))}
          </div>
          {countdown.href && (
            <a href={countdown.href} className="btn-primary rounded-full px-7 py-3 text-base">
              {t("لا تفوّتها", "Don't miss it")}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
