"use client";

/**
 * STORE SLOT — product page pickers, OFFSIDE style.
 *   Player («اللاعب») → a team sheet: numbered circle + name per player.
 *   Sleeve («الكم», only on products with long sleeves) → two buttons with a
 *   short / long sleeve shirt icon, between the player and the size.
 *   Size → clear buttons; a size out of stock for the chosen player is struck
 *   through and disabled.
 *   Anything else (color…) → simple chips / swatches.
 * Only renders and calls onSelect; core owns selection, availability and
 * validation. Size help: the guide shows when a size chart exists; the size
 * assistant only when core passes it (Settings → size assistant on).
 */
import type { ReactNode } from "react";
import type { PickerAttribute, VariantPickerProps } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { SLEEVE_ATTR } from "@/lib/sleeve";
import { isNoName, PLAYER_ATTR, SIZE_ATTR } from "./config";

/** "لامين يامال 10" / "Lamine Yamal 10" → { name, number }. */
function split(label: string): { name: string; number: string } {
  const m = label.trim().match(/^(.*?)\s*(\d{1,2})$/);
  return m ? { name: m[1], number: m[2] } : { name: label, number: "" };
}

export function VariantPicker({ locale, attributes, onSelect }: VariantPickerProps) {
  const t = tr(locale);
  const player = attributes.find((a) => a.code === PLAYER_ATTR);
  const size = attributes.find((a) => a.code === SIZE_ATTR);
  // Core only passes the sleeve when the product has long sleeves too (short preselected).
  const sleeve = attributes.find((a) => a.code === SLEEVE_ATTR);
  const rest = attributes.filter((a) => a !== player && a !== size && a !== sleeve);

  return (
    <div className="space-y-6">
      {player && <TeamSheet a={player} onSelect={onSelect} t={t} />}
      {sleeve && <Sleeve a={sleeve} onSelect={onSelect} t={t} />}
      {size && <Sizes a={size} onSelect={onSelect} t={t} />}
      {rest.map((a) => (
        <Group key={a.id} a={a} t={t}>
          <div className="flex flex-wrap gap-2">
            {a.values.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={v.selected}
                aria-label={v.colorHex ? v.label : undefined}
                title={v.colorHex ? v.label : undefined}
                onClick={() => onSelect(a.id, v.id)}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm transition ${
                  v.selected ? "border-fg bg-fg text-page" : "border-line bg-surface hover:border-fg"
                } ${v.available ? "" : "opacity-50 line-through"}`}
              >
                {v.colorHex && <span aria-hidden className="size-5 rounded-full border border-line" style={{ background: v.colorHex }} />}
                {!v.colorHex && v.label}
              </button>
            ))}
          </div>
        </Group>
      ))}
    </div>
  );
}

type T = ReturnType<typeof tr>;

function Group({ a, t, children, aside }: { a: PickerAttribute; t: T; children: ReactNode; aside?: ReactNode }) {
  const id = `ofs-pick-${a.id}`;
  return (
    <div role="group" aria-labelledby={id}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p id={id} className="text-sm">
          <span className="font-head text-base text-fg">{a.name}</span>
          {a.selectedLabel && <span className="ms-2 text-muted">{a.selectedLabel}</span>}
          {!a.selectedLabel && <span className="ms-2 text-kick-ink">{t("اختار", "Choose", "בחרו")}</span>}
        </p>
        {aside}
      </div>
      {children}
    </div>
  );
}

function TeamSheet({ a, onSelect, t }: { a: PickerAttribute; onSelect: VariantPickerProps["onSelect"]; t: T }) {
  return (
    <Group a={a} t={t}>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {a.values.map((v) => {
          const plain = isNoName(v.label);
          const { name, number } = plain ? { name: v.label, number: "" } : split(v.label);
          return (
            <li key={v.id}>
              <button
                type="button"
                aria-pressed={v.selected}
                onClick={() => onSelect(a.id, v.id)}
                className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl border p-1.5 pe-3 text-start transition-colors duration-150 ${
                  v.selected ? "border-fg bg-fg text-page" : "border-line bg-surface hover:border-fg"
                } ${v.available ? "" : "opacity-45"}`}
              >
                <span
                  aria-hidden
                  className={`font-head flex size-9 shrink-0 items-center justify-center rounded-full text-sm leading-none tabular-nums ${v.selected ? "bg-signal text-navy" : "bg-plate text-fg"}`}
                >
                  {plain ? "—" : number || "•"}
                </span>
                <span className={`min-w-0 flex-1 truncate text-sm font-medium ${v.available ? "" : "line-through"}`}>{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Group>
  );
}

/** «الكم»: two equal buttons with a small shirt (short / long sleeves). First value = short. */
function Sleeve({ a, onSelect, t }: { a: PickerAttribute; onSelect: VariantPickerProps["onSelect"]; t: T }) {
  return (
    <Group a={a} t={t}>
      <div className="grid grid-cols-2 gap-2">
        {a.values.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.selected}
            aria-label={v.available ? v.label : t(`${v.label} — خالص بهالاختيار`, `${v.label} — sold out for this choice`, `${v.label} — אזל בבחירה הזו`)}
            onClick={() => onSelect(a.id, v.id)}
            className={`font-head flex min-h-12 items-center justify-center gap-2 rounded-lg border px-3 text-base transition-colors duration-150 ${
              v.selected ? "border-fg bg-fg text-page" : "border-line bg-surface text-fg hover:border-fg"
            } ${v.available ? "" : "opacity-50 line-through"}`}
          >
            <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
              <path d={i === 0 ? TEE_SHORT : TEE_LONG} />
            </svg>
            {v.label}
          </button>
        ))}
      </div>
    </Group>
  );
}
const TEE_SHORT = "M8.5 3.5Q12 5.5 15.5 3.5L20.5 6.5 19 10.5 17 9.5V20.5H7V9.5L5 10.5 3.5 6.5Z";
const TEE_LONG = "M8.5 3.5Q12 5.5 15.5 3.5L19.5 5.5 21.5 20 19 20.5 17 10.5V20.5H7V10.5L5 20.5 2.5 20 4.5 5.5Z";

function Sizes({ a, onSelect, t }: { a: PickerAttribute; onSelect: VariantPickerProps["onSelect"]; t: T }) {
  const help = a.sizeHelp;
  return (
    <Group
      a={a}
      t={t}
      aside={
        help ? (
          <span className="flex items-center gap-3 text-sm">
            {help.assistant && (
              <button
                type="button"
                onClick={help.assistant}
                aria-haspopup="dialog"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 font-medium text-fg transition-colors duration-150 hover:border-fg"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4" />
                </svg>
                {t("شو مقاسي؟", "What's my size?", "מה המידה שלי?")}
              </button>
            )}
            <button type="button" onClick={help.guide} aria-haspopup="dialog" className="min-h-9 text-muted underline underline-offset-2">
              {t("الجدول", "Chart", "טבלה")}
            </button>
          </span>
        ) : null
      }
    >
      <div className="flex flex-wrap gap-2">
        {a.values.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.selected}
            disabled={!v.available}
            aria-label={v.available ? v.label : t(`${v.label} — خالص`, `${v.label} — sold out`, `${v.label} — אזל`)}
            onClick={() => onSelect(a.id, v.id)}
            className={`font-head min-h-12 min-w-14 rounded-lg border px-3 text-base transition-colors duration-150 ${
              v.selected ? "border-fg bg-fg text-page" : "border-line bg-surface text-fg hover:border-fg"
            } disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-muted disabled:line-through`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {help?.assistant && help.advice?.status === "ok" && (
        <p data-size-advice="" className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-muted">
          <span>
            {t("مقاسك حسب قياساتك:", "Your size from your measurements:", "המידה שלכם לפי המידות שלכם:")} <b className="font-head text-fg">{help.advice.size}</b>
            {!help.advice.inStock && <span> · {t("خلصان بهالاختيار", "sold out for this choice", "אזל בבחירה הזו")}</span>}
          </span>
          <button type="button" onClick={help.assistant} className="min-h-9 font-medium text-fg underline underline-offset-4">
            {t("غيّر", "Change")}
          </button>
        </p>
      )}
    </Group>
  );
}
