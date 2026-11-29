/**
 * OFFSIDE brand pieces (no hooks → usable in server and client components).
 *   <Ring>          the logo's ring: four quarter arcs (yellow TL/BR, orange TR/BL),
 *                   split at 12, 3, 6 and 9 o'clock = the centre circle motif
 *   <Logo>          admin logo URL → else the emblem (logo-mark.png) + HTML wordmark
 *   <LinesmanFlag>  the raised flag for "Offside!" empty / not-found states
 */
import { img } from "@/lib/images";
import { BRAND, LOGO_MARK } from "./config";

const R = 44;
const C = 2 * Math.PI * R;

/** The logo ring. `gap` = gap between quarters, in viewBox units (0–100). */
export function Ring({ className = "", stroke = 6, gap = 2.4, title }: { className?: string; stroke?: number; gap?: number; title?: string }) {
  const arc = C / 4 - gap;
  // SVG circles start at 3 o'clock and run clockwise: BR, BL, TL, TR.
  const colors = [BRAND.yellow, BRAND.orange, BRAND.yellow, BRAND.orange];
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {colors.map((c, i) => (
        <circle
          key={i}
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke={c}
          strokeWidth={stroke}
          strokeDasharray={`${arc} ${C - arc}`}
          transform={`rotate(${i * 90 + (gap / C) * 180} 50 50)`}
        />
      ))}
    </svg>
  );
}

/** "OFFSIDE JERSEYS" like the logo: the text color of the theme + orange (AA orange on light). */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-head leading-none tracking-wide text-fg ${className}`} dir="ltr">
      OFFSIDE <span className="text-kick-ink">JERSEYS</span>
    </span>
  );
}

/** Emblem + wordmark. The emblem is a 96 px PNG shown at ≤ 48 px (sharp on 2× screens). */
export function Logo({
  logoUrl,
  name,
  className = "h-10 w-auto",
  priority = false,
  wordmark = "text-lg sm:text-xl",
}: {
  logoUrl: string | null;
  name: string;
  className?: string;
  priority?: boolean;
  /** Classes for the wordmark; null hides it (emblem only). */
  wordmark?: string | null;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={img(logoUrl, 320)} alt={name} className={className} height={40} width={120} fetchPriority={priority ? "high" : undefined} decoding="async" />
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_MARK} alt={wordmark === null ? name : ""} width={96} height={96} className={`${className} aspect-square`} fetchPriority={priority ? "high" : undefined} decoding="async" />
      {wordmark !== null && (
        <>
          <Wordmark className={wordmark} />
          <span className="sr-only">{name}</span>
        </>
      )}
    </span>
  );
}

/** A raised linesman's flag (yellow/orange checks), static. */
export function LinesmanFlag({ className = "" }: { className?: string }) {
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) cells.push(<rect key={`${r}-${c}`} x={c * 12} y={r * 10} width="12" height="10" fill={(r + c) % 2 ? BRAND.orange : BRAND.yellow} />);
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden>
      <g transform="rotate(-18 40 130)">
        <rect x="36" y="18" width="6" height="116" rx="3" fill="#A7A39A" />
        <rect x="35" y="108" width="8" height="26" rx="3" fill={BRAND.navy} />
        <g transform="translate(42 20)">
          <clipPath id="ofs-flag-clip">
            <path d="M0 0 H60 Q54 20 60 40 H0 Z" />
          </clipPath>
          <g clipPath="url(#ofs-flag-clip)">{cells}</g>
        </g>
      </g>
    </svg>
  );
}
