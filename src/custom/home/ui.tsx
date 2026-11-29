import type { ReactNode } from "react";

/** Home section box: 64 px between sections on phones, 96 px on desktop (half above, half below). */
export const SECTION = "mx-auto max-w-7xl py-8 lg:py-12";

/**
 * Section heading: Changa title + optional action link. The English eyebrow
 * (TEAM SHEET, NEW SIGNINGS…) shows in English only, small and muted —
 * never above an Arabic title.
 */
export function SectionHead({ title, eyebrow, locale, id, action }: { title: string; eyebrow?: string; locale?: string; id?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 px-4 sm:px-6">
      <div>
        {eyebrow && locale === "en" && <p className="mb-1 text-[11px] font-medium tracking-[0.2em] text-muted">{eyebrow}</p>}
        <h2 id={id} className="font-head text-xl text-fg sm:text-2xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

/** "View all" style text link for a section head. */
export function MoreLink({ children }: { children: ReactNode }) {
  return <span className="text-sm font-medium text-fg underline decoration-fg/30 underline-offset-4 group-hover:decoration-current">{children}</span>;
}
