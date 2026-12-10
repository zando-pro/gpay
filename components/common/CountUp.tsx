"use client";

import { useEffect, useState } from "react";
import { formatINR } from "@/lib/format";

/** Animates a rupee amount from 0 to `value` with an ease-out curve. */
export function CountUp({ value, duration = 1200, className }: { value: number; duration?: number; className?: string }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <span className={className} aria-live="polite" aria-label={formatINR(value)}>
      {formatINR(display)}
    </span>
  );
}
