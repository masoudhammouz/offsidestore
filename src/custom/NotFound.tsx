/**
 * STORE SLOT — 404: the linesman's flag, «تسلّل! الصفحة مش موجودة», and buttons
 * home / all shirts. Base renders it inside the store layout (header + footer),
 * so no logo of its own here.
 */
import type { NotFoundProps } from "@/core/custom-types";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/t";
import { LinesmanFlag } from "./brand";

export function NotFound({ locale }: NotFoundProps) {
  const t = tr(locale);
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <LinesmanFlag className="h-28 w-auto" />
      <p className="font-head text-5xl leading-none text-muted" dir="ltr">
        404
      </p>
      <h1 className="font-head text-2xl text-fg sm:text-3xl">{t("تسلّل! الصفحة مش موجودة", "Offside! Page not found", "נבדל! הדף לא נמצא")}</h1>
      <p className="max-w-sm text-muted">{t("الرابط طلع برّا الملعب. رجّع للرئيسية وكمّل.", "This link went out of play. Head back home.", "הקישור יצא מהמגרש. חזרו לדף הבית.")}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Link href="/" className="btn-primary inline-flex min-h-12 items-center rounded-full px-7 text-base">
          {t("رجوع للرئيسية", "Back home", "חזרה לדף הבית")}
        </Link>
        <Link href="/shop" className="inline-flex min-h-11 items-center font-medium underline decoration-fg/30 decoration-2 underline-offset-4 hover:decoration-fg">
          {t("كل القمصان", "All shirts", "כל החולצות")}
        </Link>
      </div>
    </div>
  );
}
