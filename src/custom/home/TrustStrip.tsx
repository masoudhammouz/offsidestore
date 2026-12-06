/** Trust strip: three small icons + short text in one row — cash on delivery · delivery from (cheapest zone) · exchange window. */
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { ShippingZoneInfo } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { formatPrice } from "@/lib/utils";

export function TrustStrip({ locale, zones, exchangeDays, currency }: { locale: string; zones: ShippingZoneInfo[]; exchangeDays: number; currency: string }) {
  const t = tr(locale);
  const min = zones.length ? Math.min(...zones.map((z) => Number(z.price))) : null;
  const delivery = min !== null ? t(`توصيل من ${formatPrice(min, currency, locale)}`, `Delivery from ${formatPrice(min, currency, locale)}`, `משלוח החל מ־${formatPrice(min, currency, locale)}`) : t("توصيل لكل المناطق", "Delivery everywhere");
  const exchange =
    exchangeDays <= 0 ? t("بدون تبديل", "No exchanges", "ללא החלפות") : exchangeDays === 1 ? t("تبديل خلال يوم", "1-day exchange", "החלפה תוך יום") : t(`تبديل خلال ${exchangeDays === 2 ? "يومين" : `${exchangeDays} أيام`}`, `${exchangeDays}-day exchange`, exchangeDays === 2 ? "החלפה תוך יומיים" : `החלפה תוך ${exchangeDays} ימים`);
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12" aria-label={t("ليش تطلب منّا", "Why order from us", "למה להזמין מאיתנו")}>
      <ul className="grid grid-cols-3 gap-2 border-y border-line py-4 text-center">
        <Item icon={<path d="M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />}>{t("الدفع عند الاستلام", "Cash on delivery")}</Item>
        <Item icon={<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7M7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />}>{delivery}</Item>
        <Item icon={<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 4v4h-4M4 20v-4h4" />}>
          <Link href="/p/exchange-policy" className="underline-offset-4 hover:underline">
            {exchange}
          </Link>
        </Item>
      </ul>
    </section>
  );
}

function Item({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex flex-col items-center gap-1.5 text-xs leading-snug text-fg sm:flex-row sm:justify-center sm:gap-2 sm:text-sm">
      <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-kick-ink" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {icon}
      </svg>
      <span>{children}</span>
    </li>
  );
}
