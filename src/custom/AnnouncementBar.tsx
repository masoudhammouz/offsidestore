/**
 * STORE SLOT — thin, quiet announcement bar: one short message at a time,
 * fading to the next every 4 s (announcement-client.tsx). Hover / focus pauses
 * it; reduced motion swaps without the fade. Screen readers get the full list
 * once (the rotating line is hidden from them, so nothing is re-announced).
 */
import type { AnnouncementBarProps } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { Rotator } from "./announcement-client";

export function AnnouncementBar({ locale, messages }: AnnouncementBarProps) {
  const t = tr(locale);
  return (
    <section aria-label={t("إعلانات", "Announcements")} className="border-b border-line bg-surface text-muted">
      <ul className="sr-only">
        {messages.map((m, i) => (
          <li key={i}>{m}</li>
        ))}
      </ul>
      <Rotator items={messages} />
    </section>
  );
}
