import type { ReactNode } from "react";

/** Section heading: the title in the page's language (Changa) and an optional action link. */
export function SectionHead({ title, id, action }: { title: string; id?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 px-4 sm:px-6">
      <h2 id={id} className="font-head text-xl text-fg sm:text-2xl">
        {title}
      </h2>
      {action}
    </div>
  );
}

/** "View all" style text link for a section head. */
export function MoreLink({ children }: { children: ReactNode }) {
  return <span className="text-sm font-medium text-link underline decoration-fg/30 underline-offset-4 group-hover:decoration-current">{children}</span>;
}
