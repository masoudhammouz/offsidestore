/**
 * STORE SLOT — empty cart: a raised linesman's flag, «تسلّل! سلتك فاضية»,
 * and a way back to the versions.
 */
import type { EmptyCartProps } from "@/core/custom-types";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/t";
import { LinesmanFlag } from "./brand";
import { VERSIONS } from "./config";

export function EmptyCart({ locale }: EmptyCartProps) {
  const t = tr(locale);
  const ar = locale === "ar";
  return (
    <div className="flex flex-col items-center gap-4 py-14 text-center">
      <LinesmanFlag className="h-36 w-auto" />
      <h2 className="font-head text-3xl text-chalk">{t("تسلّل! سلتك فاضية", "Offside! Your cart is empty")}</h2>
      <p className="max-w-sm text-grey1">{t("الحَكَم رفع الراية… رجّع حالك للعب واختار قميصك.", "The flag is up — get back onside and pick a shirt.")}</p>
      <Link href="/shop" className="btn-primary rounded-full px-7 py-3 text-base">
        {t("اختار قميصك", "Find your shirt")}
      </Link>
      <ul className="mt-2 flex flex-wrap justify-center gap-2" aria-label={t("النسخ", "Versions")}>
        {VERSIONS.map((v) => (
          <li key={v.slug}>
            <Link href={`/c/${v.slug}`} className="font-head flex items-center gap-1.5 rounded-full border border-chalk/15 bg-surface px-3 py-1.5 text-sm hover:border-signal">
              <span aria-hidden className="size-2 rounded-full" style={{ background: v.color }} />
              {ar ? v.labelAr : v.labelEn}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
