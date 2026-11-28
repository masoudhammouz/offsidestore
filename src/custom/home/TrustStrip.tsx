/** Trust strip: cash on delivery · delivery to all areas (zone prices from admin) · exchange policy (settings). */
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { ShippingZoneInfo } from "@/core/custom-types";
import { tr } from "@/lib/t";
import { formatPrice } from "@/lib/utils";
import { exchangeText } from "../policy";

export function TrustStrip({ locale, zones, exchangeDays, currency }: { locale: string; zones: ShippingZoneInfo[]; exchangeDays: number; currency: string }) {
  const t = tr(locale);
  return (
    <section className="ofs-reveal mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-label={t("ليش تطلب منّا", "Why order from us")}>
      <ul className="grid gap-3 md:grid-cols-3">
        <Item
          icon={<path d="M3 7h18v10H3zM7 12h.01M17 12h.01M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />}
          title={t("الدفع عند الاستلام", "Cash on delivery")}
          body={t("بتدفع لما يوصلك الطلب، بدون بطاقة.", "Pay when your order arrives — no card needed.")}
        />
        <Item
          icon={<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7M7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />}
          title={t("توصيل لكل المناطق", "Delivery to all areas")}
          body={
            zones.length > 0 ? (
              <ul className="mt-1 space-y-0.5">
                {zones.map((z) => (
                  <li key={z.id} className="flex justify-between gap-3">
                    <span>{z.name}</span>
                    <span className="font-num text-signal">{formatPrice(z.price, currency, locale)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              t("الضفة والقدس والداخل.", "West Bank, Jerusalem and the 48 areas.")
            )
          }
        />
        <Item
          icon={<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 4v4h-4M4 20v-4h4" />}
          title={exchangeText(exchangeDays, t)}
          body={
            <Link href="/p/exchange-policy" className="underline underline-offset-2 hover:text-signal">
              {t("اقرأ سياسة التبديل", "Read the exchange policy")}
            </Link>
          }
        />
      </ul>
    </section>
  );
}

function Item({ icon, title, body }: { icon: ReactNode; title: string; body: ReactNode }) {
  return (
    <li className="flex gap-4 rounded-2xl border border-chalk/10 bg-surface p-4">
      <span className="ofs-gradient-bg flex size-11 shrink-0 items-center justify-center rounded-full">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {icon}
        </svg>
      </span>
      <div className="min-w-0 flex-1 text-sm text-grey1">
        <p className="font-head text-base text-chalk">{title}</p>
        <div className="mt-0.5">{body}</div>
      </div>
    </li>
  );
}
