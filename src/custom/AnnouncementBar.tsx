/**
 * STORE SLOT — the stadium LED board above the header.
 * Messages scroll (CSS marquee, ⚽ separators, two copies for a seamless loop,
 * reversed in RTL). Hover / focus pauses it. Reduced motion: the marquee is
 * hidden and the messages show statically, one at a time (LedRotator).
 */
import type { AnnouncementBarProps } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { LedRotator } from "./announcement-client";

export function AnnouncementBar({ locale, messages }: AnnouncementBarProps) {
  const t = tr(locale);
  // Repeat short lists so one copy is wider than the screen.
  const run = messages.length >= 4 ? messages : [...messages, ...messages, ...messages, ...messages].slice(0, Math.max(4, messages.length));
  // ~4s per message keeps the reading speed steady whatever the count.
  const duration = `${Math.max(18, run.length * 5)}s`;
  const copy = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {run.map((m, i) => (
        <li key={i} className="flex items-center whitespace-nowrap">
          <span className="px-5">{m}</span>
          <span aria-hidden className="text-xs">⚽</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={t("إعلانات", "Announcements")} className="ofs-led ofs-led-text font-head relative overflow-hidden text-[13px] leading-8 sm:text-sm" tabIndex={0}>
      <div className="ofs-marquee-wrap">
        <div className="ofs-marquee-track flex w-max" style={{ ["--ofs-marquee-dur" as string]: duration }}>
          {copy(false)}
          {copy(true)}
        </div>
      </div>
      <div className="ofs-led-static px-4 text-center">
        <LedRotator items={messages} />
      </div>
    </section>
  );
}
