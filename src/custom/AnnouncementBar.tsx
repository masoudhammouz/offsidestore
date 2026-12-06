/**
 * STORE SLOT — the stadium LED board above the header, calm: thin, muted
 * colors, a faint dot-matrix surface, and a slow marquee (half the old speed;
 * two copies for a seamless loop, reversed in RTL). Hover / focus pauses it.
 * Reduced motion: no marquee — one message at a time, fading (Rotator).
 * Screen readers get the list once (sr-only); the moving copies are hidden from them.
 */
import type { AnnouncementBarProps } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { Rotator } from "./announcement-client";

export function AnnouncementBar({ locale, messages }: AnnouncementBarProps) {
  const t = tr(locale);
  // Repeat short lists so one copy is wider than the screen.
  const run = messages.length >= 4 ? messages : [...messages, ...messages, ...messages, ...messages].slice(0, Math.max(4, messages.length));
  // ~10 s per message (the old board ran ~5 s).
  const duration = `${Math.max(36, run.length * 10)}s`;
  const copy = () => (
    <ul className="flex shrink-0 items-center" aria-hidden>
      {run.map((m, i) => (
        <li key={i} className="flex items-center whitespace-nowrap">
          <span className="px-6">{m}</span>
          <span aria-hidden className="size-1 rounded-full bg-current opacity-50" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={t("إعلانات", "Announcements", "הודעות")} className="ofs-led relative overflow-hidden text-xs leading-7 text-muted" tabIndex={0}>
      <ul className="sr-only">
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <div className="ofs-marquee-wrap">
        <div className="ofs-marquee-track flex w-max" style={{ ["--ofs-marquee-dur" as string]: duration }}>
          {copy()}
          {copy()}
        </div>
      </div>
      <div className="ofs-led-static">
        <Rotator items={messages} />
      </div>
    </section>
  );
}
