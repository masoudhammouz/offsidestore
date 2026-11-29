/**
 * OFFSIDE fonts (store slot). Body stays IBM Plex Sans Arabic (admin setting).
 *   --ofs-font-head  Changa 700      — headings, Arabic + Latin
 *   --ofs-font-num   Anton 400        — huge Latin numbers, prices, labels
 * Used through theme.css (.font-head, .font-num).
 */
import { Anton, Changa } from "next/font/google";
import type { StoreFonts } from "@/core/custom-types";

// One weight (700): two font files fewer than 700+800. Preloaded: without it the late swap shifted layout (CLS 0.05–0.08).
const head = Changa({ subsets: ["arabic", "latin"], weight: "700", display: "swap", variable: "--ofs-font-head" });
// Numbers are not the LCP text: don't preload, swap in when ready.
const num = Anton({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false, variable: "--ofs-font-num" });

export const fonts: StoreFonts = { className: `${head.variable} ${num.variable}` };
