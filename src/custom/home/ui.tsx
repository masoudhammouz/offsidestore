import type { ReactNode } from "react";

/** Section heading: small Anton kicker ("02 · TEAMS"), big Changa title, optional action. */
export function SectionHead({ kicker, title, id, action }: { kicker: string; title: string; id?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 px-4 sm:px-6">
      <div>
        <p className="font-num text-xs tracking-[0.3em] text-signal" dir="ltr">
          {kicker}
        </p>
        <h2 id={id} className="font-head mt-1 text-[clamp(1.6rem,6vw,2.5rem)] text-chalk">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
