/**
 * OFFSIDE brand pieces (no hooks → usable in server and client components).
 *   <Ring>       the logo's two-piece yellow/orange ring = centre circle
 *   <PitchLines> thin chalk pitch markings (optionally drawing themselves)
 *   <Logo>       admin logo → public/custom file → ring + wordmark fallback
 */
import type { CSSProperties } from "react";
import { img } from "@/lib/images";
import { LOGO_FILE } from "./config";

const R = 44;
const C = 2 * Math.PI * R;
const GAP = 9;

/** Two arcs (yellow, orange) with gaps, like the logo ring. */
export function Ring({ className = "", stroke = 7, title }: { className?: string; stroke?: number; title?: string }) {
  const arc = C / 2 - GAP;
  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <circle cx="50" cy="50" r={R} fill="none" stroke="#FEE300" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc} ${C - arc}`} transform="rotate(-160 50 50)" />
      <circle cx="50" cy="50" r={R} fill="none" stroke="#EF6B20" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc} ${C - arc}`} transform="rotate(20 50 50)" />
    </svg>
  );
}

/**
 * Half-pitch / full-pitch markings, landscape (viewBox 0 0 160 100).
 * `draw` animates each line with stroke-dashoffset (CSS .ofs-draw; reduced motion → shown at once).
 */
export function PitchLines({ className = "", draw = false, opacity = 0.18 }: { className?: string; draw?: boolean; opacity?: number }) {
  const d = (len: number, delay = 0) => (draw ? { className: "ofs-draw", style: { "--len": len, animationDelay: `${delay}s` } as CSSProperties } : {});
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden fill="none" stroke="#F4F1EA" strokeOpacity={opacity} strokeWidth="0.6" vectorEffect="non-scaling-stroke">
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

/** Ring + "OFFSIDE" wordmark, used until a logo file/URL is set. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} dir="ltr">
      <Ring className="size-8" stroke={9} />
      <span className="font-num text-xl leading-none tracking-wide text-chalk">
        OFFSIDE<span className="ms-1 align-top text-[0.55em] text-signal">JERSEYS</span>
      </span>
    </span>
  );
}

export function Logo({ logoUrl, name, className = "h-10 w-auto", priority = false }: { logoUrl: string | null; name: string; className?: string; priority?: boolean }) {
  const src = logoUrl ? img(logoUrl, 320) : LOGO_FILE;
  if (!src) return <Wordmark />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} className={className} height={40} width={120} fetchPriority={priority ? "high" : undefined} decoding="async" />
  );
}
