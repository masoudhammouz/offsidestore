/**
 * OFFSIDE brand pieces (no hooks → usable in server and client components).
 *   <Ring>       the logo's ring: four quarter arcs (yellow TL/BR, orange TR/BL),
 *                split at 12, 3, 6 and 9 o'clock = the centre circle motif
 *   <PitchLines> thin chalk pitch markings (optionally drawing themselves)
 *   <Logo>       admin logo URL → else the emblem (logo-mark.png) + HTML wordmark
 */
import type { CSSProperties } from "react";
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

/**
 * Full-pitch markings, landscape (viewBox 0 0 160 100).
 * `draw` animates each line with stroke-dashoffset (CSS .ofs-draw, done in ≤ 1.15 s;
 * reduced motion → shown at once).
 */
export function PitchLines({ className = "", draw = false, opacity = 0.18 }: { className?: string; draw?: boolean; opacity?: number }) {
  const d = (len: number, delay = 0) => (draw ? { className: "ofs-draw", style: { "--len": len, animationDelay: `${delay}s` } as CSSProperties } : {});
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={`ofs-pitch ${className}`} aria-hidden fill="none" stroke="#F4F1EA" strokeOpacity={opacity} strokeWidth="0.6" vectorEffect="non-scaling-stroke">
      <rect x="4" y="4" width="152" height="92" {...d(490)} />
      <line x1="80" y1="4" x2="80" y2="96" {...d(92, 0.06)} />
      <circle cx="80" cy="50" r="14" {...d(90, 0.12)} />
      <circle cx="80" cy="50" r="0.9" fill="#F4F1EA" fillOpacity={opacity} />
      <rect x="4" y="26" width="22" height="48" {...d(140, 0.18)} />
      <rect x="134" y="26" width="22" height="48" {...d(140, 0.18)} />
      <rect x="4" y="38" width="8" height="24" {...d(64, 0.24)} />
      <rect x="148" y="38" width="8" height="24" {...d(64, 0.24)} />
      <path d="M26 41a10 10 0 0 1 0 18" {...d(32, 0.3)} />
      <path d="M134 41a10 10 0 0 0 0 18" {...d(32, 0.3)} />
    </svg>
  );
}

/** "OFFSIDE JERSEYS" in the logo's colors, readable on dark (chalk + orange). */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-num leading-none tracking-wide text-chalk ${className}`} dir="ltr">
      OFFSIDE <span className="text-kick">JERSEYS</span>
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

/** A raised linesman's flag (yellow/orange checks) — the "Offside!" motif for empty / not-found states. */
export function LinesmanFlag({ className = "" }: { className?: string }) {
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) cells.push(<rect key={`${r}-${c}`} x={c * 12} y={r * 10} width="12" height="10" fill={(r + c) % 2 ? BRAND.orange : BRAND.yellow} />);
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden>
      {/* the pole, raised at an angle */}
      <g transform="rotate(-18 40 130)">
        <rect x="36" y="18" width="6" height="116" rx="3" fill="#C9C3B8" />
        <rect x="35" y="108" width="8" height="26" rx="3" fill="#0E2346" stroke="#F4F1EA" strokeOpacity=".3" />
        <g transform="translate(42 20)" className="ofs-flag-wave">
          <clipPath id="ofs-flag-clip">
            <path d="M0 0 H60 Q54 20 60 40 H0 Z" />
          </clipPath>
          <g clipPath="url(#ofs-flag-clip)">{cells}</g>
        </g>
      </g>
    </svg>
  );
}
