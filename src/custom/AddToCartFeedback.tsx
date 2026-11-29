"use client";

/**
 * STORE SLOT — after a successful add to cart.
 *   1. A small ball arcs from the add button to the cart icon ([data-cart-icon]),
 *      then the cart bounces. Web Animations API only (no library), transform +
 *      opacity only (compositor), pointer-events: none — it never blocks taps.
 *   2. A yellow toast: «GOOOL! انضاف للسلة ⚽» with «كمّل تسوّق» / «روح للسلة».
 * Reduced motion: the toast only (no flight, no bounce, no slide).
 * Mounted once per add (core host); calls onDone when the toast closes.
 */
import { useEffect, useRef } from "react";
import type { AddToCartFeedbackProps } from "@/core/custom-types";
import { Link } from "@/i18n/navigation";
import { tr } from "@/lib/t";

const FLIGHT_MS = 720;
const TOAST_MS = 4500;

/** Start point: the button that was just pressed, else the product image rect, else screen centre. */
function startPoint(sourceRect: DOMRect | null): { x: number; y: number } {
  const el = document.activeElement;
  if (el instanceof HTMLButtonElement && el.getClientRects().length) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  if (sourceRect) return { x: sourceRect.left + sourceRect.width / 2, y: sourceRect.top + sourceRect.height / 2 };
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.7 };
}

export function AddToCartFeedback({ locale, sourceRect, cartIcon, onDone }: AddToCartFeedbackProps) {
  const t = tr(locale);
  const ball = useRef<HTMLSpanElement>(null);
  const toast = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);

  // Ball flight + cart bounce.
  useEffect(() => {
    const el = ball.current;
    if (!el || !cartIcon || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const icon = cartIcon.getBoundingClientRect();
    if (!icon.width) return;
    const a = startPoint(sourceRect);
    const b = { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2 };
    // Quadratic Bézier with the control point above both ends → an arc.
    const c = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - Math.max(90, Math.abs(a.x - b.x) * 0.35) };
    const frames: Keyframe[] = [];
    const N = 16;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const x = (1 - s) ** 2 * a.x + 2 * (1 - s) * s * c.x + s ** 2 * b.x;
      const y = (1 - s) ** 2 * a.y + 2 * (1 - s) * s * c.y + s ** 2 * b.y;
      frames.push({ transform: `translate(${x - 12}px, ${y - 12}px) rotate(${s * 540}deg) scale(${1 - s * 0.45})`, opacity: s > 0.92 ? 0 : 1, offset: s });
    }
    el.style.visibility = "visible";
    const flight = el.animate(frames, { duration: FLIGHT_MS, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "forwards" });
    let bounce: Animation | undefined;
    flight.onfinish = () => {
      el.style.visibility = "hidden";
      bounce = cartIcon.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.28) rotate(-8deg)" }, { transform: "scale(0.92)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }],
        { duration: 520, easing: "ease-out" },
      );
    };
    return () => {
      flight.cancel();
      bounce?.cancel();
    };
  }, [cartIcon, sourceRect]);

  // Toast auto-close; pauses while hovered or focused.
  useEffect(() => {
    timer.current = window.setTimeout(onDone, TOAST_MS);
    return () => window.clearTimeout(timer.current);
  }, [onDone]);
  const hold = () => window.clearTimeout(timer.current);
  const resume = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(onDone, 2000);
  };

  return (
    <>
      <span ref={ball} aria-hidden className="pointer-events-none fixed z-[70] size-6" style={{ visibility: "hidden", left: 0, top: 0 }}>
        <svg viewBox="0 0 24 24" className="size-6 drop-shadow-[0_4px_8px_rgb(0_0_0/0.5)]">
          <circle cx="12" cy="12" r="11" fill="#F4F1EA" stroke="#07080B" strokeWidth="1.2" />
          <path d="M12 7.2 15.4 9.7 14.1 13.7H9.9L8.6 9.7Z" fill="#07080B" />
          <path d="M12 7.2V3.2M15.4 9.7 19.6 8.4M14.1 13.7 16.6 17.4M9.9 13.7 7.4 17.4M8.6 9.7 4.4 8.4" stroke="#07080B" strokeWidth="1.1" />
        </svg>
      </span>

      <div
        ref={toast}
        role="status"
        onMouseEnter={hold}
        onMouseLeave={resume}
        onFocus={hold}
        onBlur={resume}
        className="ofs-toast fixed inset-x-3 bottom-20 z-[65] mx-auto max-w-md overflow-hidden rounded-2xl bg-signal text-pitch shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)] sm:bottom-6"
      >
        <div aria-hidden className="ofs-stripes absolute inset-0 opacity-60" />
        <div className="relative flex flex-col gap-3 p-4">
          <p className="font-head text-lg leading-tight">
            <span className="font-num me-2 tracking-wide" dir="ltr">
              {t("GOOOL!", "GOAL!")}
            </span>
            {t("انضاف للسلة ⚽", "Added to cart ⚽")}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onDone} className="font-head min-h-11 flex-1 rounded-full border-2 border-pitch/80 px-4 text-sm">
              {t("كمّل تسوّق", "Keep shopping")}
            </button>
            <Link href="/cart" onClick={onDone} className="font-head inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-pitch px-4 text-sm text-signal">
              {t("روح للسلة", "Go to cart")}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
