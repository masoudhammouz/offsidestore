/**
 * STORE SLOT — light/dark toggle (sun/moon, 44 px), in the OFFSIDE header.
 * Store-owned. Default behaviour from core; only the look is set here.
 */
import type { ThemeToggleProps } from "@/core/custom-types";
import { DefaultThemeToggle } from "@/core/defaults/theme-toggle";

export function ThemeToggle(props: ThemeToggleProps) {
  return <DefaultThemeToggle className="inline-flex size-11 items-center justify-center rounded-full text-fg transition-colors hover:bg-fg/5" {...props} />;
}
