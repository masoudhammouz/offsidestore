/**
 * OFFSIDE fonts (store slot). Body stays IBM Plex Sans Arabic (admin setting).
 *   --ofs-font-head  Changa 700/800  — headings, Arabic + Latin
 *   --ofs-font-num   Anton 400        — huge Latin numbers, prices, labels
 * Used through theme.css (.font-head, .font-num).
 */
import { Anton, Changa } from "next/font/google";
import type { StoreFonts } from "@/core/custom-types";

const head = Changa({ subsets: ["arabic", "latin"], weight: ["700", "800"], display: "swap", variable: "--ofs-font-head" });
// Numbers are not the LCP text: don't preload, swap in when ready.
const num = Anton({ subsets: ["latin", "latin-ext"], weight: "400", display: "swap", preload: false, variable: "--ofs-font-num" });

export const fonts: StoreFonts = { className: `${head.variable} ${num.variable}` };
