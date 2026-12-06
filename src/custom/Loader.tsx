/**
 * STORE SLOT — loading placeholder (cart, checkout): the two-piece logo ring spinning.
 * Reduced motion: the ring stays still (theme.css stops all animations).
 */
import type { LoaderProps } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { Ring } from "./brand";

export function Loader({ locale, size = "sm" }: LoaderProps) {
  const t = tr(locale);
  return (
    <div role="status" className={`flex ${size === "md" ? "h-60" : "h-40"} items-center justify-center`}>
      <Ring className="ofs-spin size-14" stroke={8} />
      <span className="sr-only">{t("جاري التحميل…", "Loading…", "טוען…")}</span>
    </div>
  );
}
