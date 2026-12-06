"use client";

/**
 * «نسخة لاعب ولا جمهور؟» — before/after drag slider between two fabric
 * close-ups + short points (fit, fabric, crest, price). Text: src/custom/compare.ts.
 * Home, near the end (product pages also link to it as a sheet).
 * The slider is a real <input type="range"> laid over the images: drag,
 * tap or arrow keys all work, and screen readers get a labelled slider.
 * Calm: the yellow handle is the section's one highlight.
 */
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { byLocale } from "@/lib/localized";
import { useT } from "@/lib/use-t";
import { COMPARE } from "../compare";
import { versionLabel, type Version } from "../config";
import { SECTION, SectionHead } from "./ui";

export function PlayerOrFan({ locale, player, fan }: { locale: string; player: Version; fan: Version }) {
  const t = useT();
  const L = (x: { ar: string; en: string; he: string }) => byLocale(locale, x.ar, x.en, x.he);
  const [pos, setPos] = useState(50);
  const pName = versionLabel(player, locale);
  const fName = versionLabel(fan, locale);

  return (
    <section className={SECTION} aria-labelledby="ofs-compare">
      <SectionHead id="ofs-compare" eyebrow="PLAYER vs FAN" locale={locale} title={L(COMPARE.title)} />
      <div className="grid gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-10">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-plate" style={{ ["--pos" as string]: `${pos}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPARE.images.fan} alt="" width={800} height={600} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={COMPARE.images.player} alt="" width={800} height={600} loading="lazy" decoding="async" className="ofs-compare-top absolute inset-0 h-full w-full object-cover" />

          <span className="font-head absolute start-3 top-3 rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: player.color, color: player.ink }}>
            {player.badge}
          </span>
          <span className="font-head absolute end-3 top-3 rounded px-1.5 py-0.5 text-[10px] tracking-wider" style={{ background: fan.color, color: fan.ink }}>
            {fan.badge}
          </span>

          {/* Divider + handle */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/80 rtl:translate-x-1/2" style={{ insetInlineStart: `${pos}%` }}>
            <span className="absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-signal text-navy shadow-md">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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
            aria-label={t(`قارن: ${pName} مقابل ${fName}`, `Compare: ${pName} vs ${fName}`, `השוואה: ${pName} מול ${fName}`)}
            aria-valuetext={`${pos}% ${pName}`}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        <div>
          <p className="text-muted">
            {L(COMPARE.drag)} {L(COMPARE.intro)}
          </p>
          <table className="mt-4 w-full table-fixed text-start text-sm">
            <thead>
              <tr className="border-b border-line">
                <td className="w-[5rem] py-2" />
                <th scope="col" className="font-head py-2 pe-2 text-start text-fg">
                  {pName}
                </th>
                <th scope="col" className="font-head py-2 text-start text-fg">
                  {fName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {COMPARE.points.map((p) => (
                <tr key={p.label.en}>
                  <th scope="row" className="py-2.5 pe-2 text-start font-normal text-muted">
                    {L(p.label)}
                  </th>
                  <td className="py-2.5 pe-2 text-fg">{L(p.player)}</td>
                  <td className="py-2.5 text-fg">{L(p.fan)}</td>
                </tr>
              ))}
              {(player.price != null || fan.price != null) && (
                <tr>
                  <th scope="row" className="py-2.5 pe-2 text-start font-normal text-muted">
                    {t("السعر", "Price")}
                  </th>
                  <td className="py-2.5 pe-2 text-base font-bold text-fg">{player.price != null ? `${player.price}₪` : "—"}</td>
                  <td className="py-2.5 text-base font-bold text-fg">{fan.price != null ? `${fan.price}₪` : "—"}</td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mt-4 rounded-lg bg-surface px-3 py-2.5 text-sm text-fg">{L(COMPARE.tip)}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={`/c/${player.slug}`} className="btn-primary inline-flex min-h-11 items-center rounded-full px-6">
              {pName}
            </Link>
            <Link href={`/c/${fan.slug}`} className="inline-flex min-h-11 items-center font-medium text-fg underline decoration-fg/30 decoration-2 underline-offset-4 hover:decoration-fg">
              {fName}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
