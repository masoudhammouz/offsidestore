/**
 * STORE SLOT — 404: «تسلّل! الصفحة مش موجودة», the linesman's flag over chalk
 * pitch lines, and a button home.
 * Core renders this outside the store layout (no header), so it carries the
 * `data-offside` marker itself to switch the dark storefront palette on.
 */
import type { NotFoundProps } from "@/core/custom-types";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/t";
import { LinesmanFlag, Logo, PitchLines } from "./brand";

export function NotFound({ locale }: NotFoundProps) {
  const t = tr(locale);
  return (
    <div data-offside="" className="relative flex min-h-svh flex-col overflow-hidden bg-pitch text-chalk">
      <PitchLines draw className="absolute inset-0 h-full w-full" opacity={0.12} />
      <header className="relative px-4 py-4 sm:px-6">
        <Link href="/" className="inline-flex" aria-label={t("الرئيسية", "Home")}>
          <Logo logoUrl={null} name="OFFSIDE" className="h-9 w-auto" />
        </Link>
      </header>
      <main className="relative flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-16 text-center">
        <LinesmanFlag className="h-40 w-auto sm:h-48" />
        <p className="font-num text-7xl leading-none text-signal sm:text-8xl" dir="ltr">
          404
        </p>
        <h1 className="font-head text-3xl sm:text-4xl">{t("تسلّل! الصفحة مش موجودة", "Offside! Page not found")}</h1>
        <p className="max-w-sm text-grey1">{t("الرابط طلع برّا الملعب. رجّع للرئيسية وكمّل اللعب.", "This link went out of play. Head back home and keep playing.")}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary rounded-full px-7 py-3 text-base">
            {t("رجوع للرئيسية", "Back home")}
          </Link>
          <Link href="/shop" className="btn-secondary rounded-full px-7 py-3 text-base">
            {t("كل القمصان", "All shirts")}
          </Link>
        </div>
      </main>
    </div>
  );
}
