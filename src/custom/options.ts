/**
 * STORE HOOK — OFFSIDE on/off options (admin → Settings → Look & colors → Store options).
 * Read with `customOption(settings, key)` from "@/lib/custom-options".
 */
import type { CustomOption } from "@/core/custom-types";

export const customOptions: CustomOption[] = [
  // Home «تشكيلة اليوم»: the 4-3-3 pitch (on by default); off = a plain product grid.
  { key: "pitch-layout", label: ["تشكيلة اليوم على شكل ملعب (4-3-3)", "Today's line-up as a pitch (4-3-3)"], default: true },
];
