"use client";

import { useEffect, useState } from "react";

/** Reduced-motion fallback of the LED board: one message at a time, swapped (no movement). */
export function LedRotator({ items, intervalMs = 5000 }: { items: string[]; intervalMs?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2 || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), intervalMs);
    return () => clearInterval(id);
  }, [items.length, intervalMs]);
  return <span>{items[i % items.length]}</span>;
}
