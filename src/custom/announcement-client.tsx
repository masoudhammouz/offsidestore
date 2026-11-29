"use client";

import { useEffect, useState } from "react";

/** Reduced-motion fallback of the LED board: one message at a time, fading in every `intervalMs` (only runs with reduced motion). */
export function Rotator({ items, intervalMs = 4000 }: { items: string[]; intervalMs?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2 || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), intervalMs);
    return () => clearInterval(id);
  }, [items.length, intervalMs]);
  return (
    <p aria-hidden className="mx-auto flex h-7 max-w-7xl items-center justify-center overflow-hidden px-4 text-center">
      <span key={i} className="ofs-ann truncate">
        {items[i % items.length]}
      </span>
    </p>
  );
}
