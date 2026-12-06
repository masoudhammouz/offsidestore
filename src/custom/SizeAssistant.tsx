"use client";

/**
 * STORE SLOT — «شو مقاسي؟» (size assistant + chart), Matchday, calm.
 * Bottom sheet on phones, a popover beside the product info on desktop.
 * Big height / weight steppers (weight hidden on kids charts), fit as 3 chips,
 * the answer as a big size badge with the alternative under it, then the chart
 * (collapsible). Core computes the advice and keeps the profile (localStorage);
 * this file only renders. Props: SizeAssistantProps (src/core/custom-types.ts).
 */
import { useEffect, useRef, useState } from "react";
import type { Fit, SizeAssistantProps } from "@/core/custom-types";
import { ChartTable } from "@/core/defaults/size-assistant";
import { adviceText } from "@/lib/size-assistant";
import { tr } from "@/lib/t";

type T = ReturnType<typeof tr>;

export function SizeAssistant(p: SizeAssistantProps) {
  const t = tr(p.locale);
  const closer = useRef<HTMLButtonElement>(null);
  const filled = (!p.needsHeight || !!p.profile.height) && (!p.needsWeight || !!p.profile.weight);
  // A saved profile shows the answer at once; «غيّر» opens the steppers.
  const [editing, setEditing] = useState(!filled);
  const kids = p.needsHeight && !p.needsWeight;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && p.onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening
  }, []);

  const a = p.advice;
  const text = a ? adviceText(a, t) : null;
  const fits: [Fit, string][] = [
    ["tight", t("ضيقة", "Tight")],
    ["regular", t("عادية", "Regular")],
    ["loose", t("واسعة", "Loose")],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-start sm:justify-end sm:p-6 sm:pt-24" role="dialog" aria-modal="true" aria-labelledby="ofs-size">
      <div className="ofs-sheet absolute inset-0 bg-[var(--ofs-overlay)]" onClick={p.onClose} />
      <div className="ofs-rise relative max-h-[88svh] w-full overflow-y-auto rounded-t-2xl border-t border-line bg-surface p-5 pb-8 text-fg sm:w-[400px] sm:rounded-2xl sm:border sm:shadow-xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="ofs-size" className="font-head text-xl">
            {p.assistantEnabled ? t("شو مقاسي؟", "What's my size?", "מה המידה שלי?") : t("جدول المقاسات", "Size chart")}
          </h2>
          <button ref={closer} type="button" onClick={p.onClose} aria-label={t("إغلاق", "Close")} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-fg/5">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {p.assistantEnabled && (
          <div className="space-y-4">
            {editing ? (
              <>
                <div className="grid gap-2">
                  {p.needsHeight && (
                    <Stepper
                      t={t}
                      label={kids ? t("طول الطفل", "Child's height", "גובה הילד") : t("طولك", "Height", "גובה")}
                      unit={t("سم", "cm")}
                      value={p.profile.height}
                      start={kids ? 120 : 172}
                      min={60}
                      max={230}
                      onChange={(height) => p.onProfileChange({ ...p.profile, height })}
                    />
                  )}
                  {p.needsWeight && (
                    <Stepper t={t} label={t("وزنك", "Weight", "משקל")} unit={t("كغ", "kg")} value={p.profile.weight} start={70} min={25} max={200} onChange={(weight) => p.onProfileChange({ ...p.profile, weight })} />
                  )}
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm text-muted">{t("كيف بتحبها؟", "How do you like it?", "איזו גזרה אתם אוהבים?")}</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {fits.map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={p.profile.fit === k}
                        onClick={() => p.onProfileChange({ ...p.profile, fit: k })}
                        className={`min-h-11 rounded-full border text-sm font-medium transition-colors duration-150 ${p.profile.fit === k ? "border-signal bg-signal text-navy" : "border-line bg-surface hover:border-fg"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            ) : (
              <p className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-page px-3 text-sm text-muted">
                <span>
                  {[
                    p.needsHeight && p.profile.height ? `${p.profile.height} ${t("سم", "cm")}` : "",
                    p.needsWeight && p.profile.weight ? `${p.profile.weight} ${t("كغ", "kg")}` : "",
                    fits.find(([k]) => k === p.profile.fit)?.[1],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <button type="button" onClick={() => setEditing(true)} className="min-h-11 px-1 font-medium text-fg underline underline-offset-4">
                  {t("غيّر", "Change")}
                </button>
              </p>
            )}

            {a && text && a.status !== "need-input" && (
              <div aria-live="polite" className="rounded-card border border-line bg-card p-4">
                {a.status === "ok" ? (
                  <div className="flex items-center gap-4">
                    <span className="font-head flex size-20 shrink-0 items-center justify-center rounded-2xl bg-fg text-4xl text-page" aria-hidden>
                      {a.size}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="font-head text-lg">{text.headline}</p>
                      {text.lines.map((l) => (
                        <p key={l} className="text-sm text-muted">
                          {l}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-head text-lg">{text.headline}</p>
                    {text.lines.map((l) => (
                      <p key={l} className="text-sm text-muted">
                        {l}
                      </p>
                    ))}
                  </div>
                )}
                {a.status === "ok" && (a.inStock || a.alternative?.inStock) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {a.inStock && (
                      <button type="button" onClick={() => p.onPick(a.size)} className="btn-primary min-h-11 flex-1">
                        {t(`اختار ${a.size}`, `Pick ${a.size}`, `בחרו ${a.size}`)}
                      </button>
                    )}
                    {a.alternative?.inStock && (
                      <button type="button" onClick={() => p.onPick(a.alternative!.size)} className="btn-secondary min-h-11 flex-1">
                        {t(`اختار ${a.alternative.size}`, `Pick ${a.alternative.size}`, `בחרו ${a.alternative.size}`)}
                      </button>
                    )}
                  </div>
                )}
                {a.status === "out-of-range" && p.whatsappHref && (
                  <a href={p.whatsappHref} target="_blank" rel="noopener" className="btn-primary mt-4 inline-flex min-h-11 w-full items-center justify-center">
                    {t("اسألنا على واتساب", "Ask us on WhatsApp")}
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        <details className="group mt-4 rounded-card border border-line" open={!p.assistantEnabled || p.view === "guide"}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 text-sm font-medium">
            {t("جدول المقاسات", "Size chart")}
            <svg viewBox="0 0 24 24" className="size-4 text-muted transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="border-t border-line p-3">
            <ChartTable chart={p.chart} locale={p.locale} note={p.note} />
          </div>
        </details>
      </div>
    </div>
  );
}

/** Big number with − / + (44 px targets); typing works too. Empty starts from `start`. */
function Stepper({ t, label, unit, value, start, min, max, onChange }: { t: T; label: string; unit: string; value: number | null; start: number; min: number; max: number; onChange: (v: number | null) => void }) {
  const step = (d: number) => onChange(Math.max(min, Math.min(max, (value ?? start - d) + d)));
  const btn = "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-xl hover:border-fg disabled:opacity-40";
  return (
    <div className="flex items-center gap-3 rounded-card border border-line bg-page px-3 py-2">
      <span className="w-20 shrink-0 text-sm text-muted">{label}</span>
      <span className="flex flex-1 items-center gap-2">
        <button type="button" className={btn} onClick={() => step(-1)} disabled={value != null && value <= min} aria-label={t(`${label} ناقص 1`, `${label} minus 1`, `${label} פחות 1`)}>
          −
        </button>
        <span className="flex min-w-0 flex-1 items-baseline justify-center gap-1">
          <input
            type="number"
            inputMode="numeric"
            value={value ?? ""}
            placeholder={String(start)}
            onChange={(e) => onChange(e.target.value === "" ? null : Math.max(0, Math.min(max, Number(e.target.value) || 0)) || null)}
            className="font-head w-20 bg-transparent text-center text-3xl outline-none placeholder:text-muted/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            aria-label={`${label} (${unit})`}
          />
          <span className="text-sm text-muted">{unit}</span>
        </span>
        <button type="button" className={btn} onClick={() => step(1)} disabled={value != null && value >= max} aria-label={t(`${label} زايد 1`, `${label} plus 1`, `${label} ועוד 1`)}>
          +
        </button>
      </span>
    </div>
  );
}
