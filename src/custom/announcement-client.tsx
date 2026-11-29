"use client";

import { useEffect, useState } from "react";

/** One message at a time, fading in every `intervalMs`. Pauses while hovered or focused. */
export function Rotator({ items, intervalMs = 4000 }: { items: string[]; intervalMs?: number }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (items.length < 2 || paused) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), intervalMs);
    return () => clearInterval(id);
  }, [items.length, intervalMs, paused]);
  return (
    <p
      aria-hidden
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-auto flex h-8 max-w-7xl items-center justify-center overflow-hidden px-4 text-center text-xs"
    >
      <span key={i} className="ofs-ann truncate">
        {items[i % items.length]}
      </span>
    </p>
  );
}
