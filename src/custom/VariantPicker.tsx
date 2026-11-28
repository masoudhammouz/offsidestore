"use client";

/**
 * STORE SLOT — product page pickers, OFFSIDE style.
 *   Player («اللاعب») → a team sheet: numbered circle + name per player.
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
  const rest = attributes.filter((a) => a !== player && a !== size);

  return (
    <div className="space-y-6">
      {player && <TeamSheet a={player} onSelect={onSelect} t={t} />}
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
                  v.selected ? "border-transparent bg-signal text-pitch" : "border-chalk/20 bg-surface hover:border-signal"
                } ${v.available ? "" : "opacity-50 line-through"}`}
              >
                {v.colorHex && <span aria-hidden className="size-5 rounded-full border border-chalk/30" style={{ background: v.colorHex }} />}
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
          <span className="font-head text-base text-chalk">{a.name}</span>
          {a.selectedLabel && <span className="ms-2 text-grey1">{a.selectedLabel}</span>}
          {!a.selectedLabel && <span className="ms-2 text-kick">{t("اختار", "Choose")}</span>}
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
                className={`flex w-full items-center gap-2.5 rounded-xl border p-1.5 pe-3 text-start transition ${
                  v.selected ? "border-transparent bg-gradient-to-r from-signal to-kick text-pitch" : "border-chalk/15 bg-surface hover:border-signal"
                } ${v.available ? "" : "opacity-45"}`}
              >
                <span
                  aria-hidden
                  className={`font-num flex size-10 shrink-0 items-center justify-center rounded-full text-lg leading-none ${v.selected ? "bg-pitch text-signal" : "bg-navy text-chalk"}`}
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

function Sizes({ a, onSelect, t }: { a: PickerAttribute; onSelect: VariantPickerProps["onSelect"]; t: T }) {
  const help = a.sizeHelp;
  return (
    <Group
      a={a}
      t={t}
      aside={
        help ? (
          <span className="flex gap-3 text-sm">
            {help.assistant && (
              <button type="button" onClick={help.assistant} className="font-medium text-signal underline underline-offset-2">
                {t("ساعدني أختار المقاس", "Find my size")}
              </button>
            )}
            <button type="button" onClick={help.guide} className="text-grey1 underline underline-offset-2">
              {t("دليل المقاسات", "Size guide")}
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
            aria-label={v.available ? v.label : t(`${v.label} — خالص`, `${v.label} — sold out`)}
            onClick={() => onSelect(a.id, v.id)}
            className={`font-num min-h-12 min-w-14 rounded-lg border px-3 text-lg tracking-wide transition ${
              v.selected ? "border-transparent bg-signal text-pitch" : "border-chalk/20 bg-surface text-chalk hover:border-signal"
            } disabled:cursor-not-allowed disabled:border-chalk/10 disabled:bg-transparent disabled:text-grey3 disabled:line-through`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </Group>
  );
}
