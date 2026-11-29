/**
 * OFFSIDE fonts (store slot). Body stays IBM Plex Sans Arabic (admin setting).
 *   --ofs-font-head  Changa 700 — headings, badges and prices, Arabic + Latin
 * Used through theme.css (.font-head). Anton was dropped in the calm redesign
 * (one display font, one weight: fewer downloads).
 */
import { Changa } from "next/font/google";
import type { StoreFonts } from "@/core/custom-types";

// One weight (700). Preloaded: without it the late swap shifted layout (CLS 0.05–0.08).
const head = Changa({ subsets: ["arabic", "latin"], weight: "700", display: "swap", variable: "--ofs-font-head" });

export const fonts: StoreFonts = { className: head.variable };
