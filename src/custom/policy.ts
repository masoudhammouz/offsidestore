/** Store policy text built from settings / slot props (shared by Footer and the home trust strip). */
import type { ShippingZoneInfo } from "@/core/custom-types";
import type { T } from "@/lib/t";
import { formatPrice } from "@/lib/utils";

/** "تبديل خلال يوم من الاستلام" / "Exchange within 1 day of delivery". */
export function exchangeText(days: number, t: T): string {
  if (days <= 0) return t("بدون تبديل", "No exchanges");
  const ar = days === 1 ? "يوم" : days === 2 ? "يومين" : days <= 10 ? `${days} أيام` : `${days} يوماً`;
  return t(`تبديل خلال ${ar} من الاستلام`, `Exchange within ${days} day${days === 1 ? "" : "s"} of delivery`);
}

/** "الضفة الغربية 20 ₪ · القدس 30 ₪ · …" */
export function zonesText(zones: ShippingZoneInfo[], currency: string, locale: string): string {
  return zones.map((z) => `${z.name} ${formatPrice(z.price, currency, locale)}`).join(" · ");
}
