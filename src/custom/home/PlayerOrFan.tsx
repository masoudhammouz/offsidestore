"use client";

/**
 * «نسخة لاعب ولا جمهور؟» — before/after drag slider between two fabric
 * close-ups + short points (fit, fabric, crest, price). Text: src/custom/compare.ts.
 * The slider is a real <input type="range"> laid over the images: drag,
 * tap or arrow keys all work, and screen readers get a labelled slider.
 */
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useT } from "@/lib/use-t";
import { COMPARE } from "../compare";
import type { Version } from "../config";
import { SectionHead } from "./ui";

export function PlayerOrFan({ locale, player, fan }: { locale: string; player: Version; fan: Version }) {
  const t = useT();
  const ar = locale === "ar";
  const L = (x: { ar: string; en: string }) => (ar ? x.ar : x.en);
  const [pos, setPos] = useState(50);
  const pName = ar ? player.labelAr : player.labelEn;
  const fName = ar ? fan.labelAr : fan.labelEn;

  return (
    <section className="ofs-reveal mx-auto max-w-7xl py-10" aria-labelledby="ofs-compare">
      <SectionHead id="ofs-compare" kicker="PLAYER vs FAN" title={L(COMPARE.title)} />
      <div className="grid gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-chalk/10 bg-navy" style={{ ["--pos" as string]: `${pos}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPARE.images.fan} alt="" width={800} height={600} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPARE.images.player} alt="" width={800} height={600} loading="lazy" decoding="async" className="ofs-compare-top absolute inset-0 h-full w-full object-cover" />

          <span className="font-num absolute start-3 top-3 rounded px-2 py-0.5 text-xs tracking-widest" style={{ background: player.color, color: player.ink }}>
            {player.badge}
          </span>
          <span className="font-num absolute end-3 top-3 rounded px-2 py-0.5 text-xs tracking-widest" style={{ background: fan.color, color: fan.ink }}>
            {fan.badge}
          </span>

          {/* Divider + handle */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-chalk rtl:translate-x-1/2" style={{ insetInlineStart: `${pos}%` }}>
            <span className="ofs-gradient-bg absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-lg">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 6-6 6 6 6M15 6l6 6-6 6" />
              </svg>
            </span>
          </span>

          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={(e) => setPos(Number(e.target.value))}
            aria-label={t(`قارن: ${pName} مقابل ${fName}`, `Compare: ${pName} vs ${fName}`)}
            aria-valuetext={t(`${pos}% ${pName}`, `${pos}% ${pName}`)}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        <div>
          <p className="text-grey1">{L(COMPARE.intro)}</p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-chalk/10 bg-surface">
            <table className="w-full table-fixed text-start text-sm">
              <thead className="bg-surface-2">
                <tr>
                  <td className="w-[5.5rem] px-4 py-2.5" />
                  <th scope="col" className="font-head px-2 py-2.5 text-start" style={{ color: player.color }}>
                    {pName}
                  </th>
                  <th scope="col" className="font-head px-2 py-2.5 text-start" style={{ color: fan.color }}>
                    {fName}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chalk/10">
                {COMPARE.points.map((p) => (
                  <tr key={p.label.en}>
                    <th scope="row" className="px-4 py-3 text-start font-normal text-grey2">
                      {L(p.label)}
                    </th>
                    <td className="px-2 py-3 text-chalk">{L(p.player)}</td>
                    <td className="px-2 py-3 text-chalk">{L(p.fan)}</td>
                  </tr>
                ))}
                {(player.price != null || fan.price != null) && (
                  <tr>
                    <th scope="row" className="px-4 py-3 text-start font-normal text-grey2">
                      {t("السعر", "Price")}
                    </th>
                    <td className="font-num px-2 py-3 text-xl text-signal">{player.price != null ? `${player.price}₪` : "—"}</td>
                    <td className="font-num px-2 py-3 text-xl text-kick">{fan.price != null ? `${fan.price}₪` : "—"}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-4 rounded-xl border border-signal/30 bg-signal/5 px-4 py-3 text-sm text-chalk">💡 {L(COMPARE.tip)}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/c/${player.slug}`} className="btn-primary rounded-full px-6 py-2.5">
              {pName}
            </Link>
            <Link href={`/c/${fan.slug}`} className="btn-secondary rounded-full px-6 py-2.5">
              {fName}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
