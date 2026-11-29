/**
 * STORE SLOT — empty cart: the linesman's flag, «تسلّل! سلتك فاضية», a button
 * to the shop and links to the five versions.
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
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <LinesmanFlag className="h-24 w-auto" />
      <h2 className="font-head text-2xl text-fg">{t("تسلّل! سلتك فاضية", "Offside! Your cart is empty")}</h2>
      <p className="max-w-sm text-muted">{t("رجّع حالك للعب واختار قميصك.", "Get back onside and pick a shirt.")}</p>
      <Link href="/shop" className="btn-primary mt-1 inline-flex min-h-12 items-center rounded-full px-7 text-base">
        {t("اختار قميصك", "Find your shirt")}
      </Link>
      <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label={t("النسخ", "Versions")}>
        {VERSIONS.map((v) => (
          <li key={v.slug}>
            <Link href={`/c/${v.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3 text-sm transition-colors hover:border-fg">
              {ar ? v.labelAr : v.labelEn}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
