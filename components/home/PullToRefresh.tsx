"use client";

import { useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const THRESHOLD = 64;
const MAX_PULL = 96;

/** Touch pull-to-refresh for a scroll container (works inside the phone frame). */
export function PullToRefresh({
  onRefresh,
  children,
  className,
}: {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onTouchStart = (e: React.TouchEvent) => {
    if (refreshing || (scroller.current?.scrollTop ?? 0) > 0) return;
    startY.current = e.touches[0].clientY;
    setDragging(true);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current === null) return;
    const dy = e.touches[0].clientY - startY.current;
    setPull(dy > 0 ? Math.min(MAX_PULL, dy * 0.5) : 0);
  };

  const onTouchEnd = async () => {
    setDragging(false);
    startY.current = null;
    if (pull >= THRESHOLD) {
      setRefreshing(true);
      setPull(56);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPull(0);
      }
    } else {
      setPull(0);
    }
  };

  return (
    <div
      ref={scroller}
      className={cn("relative overflow-y-auto overscroll-contain", className)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      aria-busy={refreshing}
    >
      <div
        className={cn("flex items-end justify-center overflow-hidden", !dragging && "transition-[height] duration-300")}
        style={{ height: pull }}
        aria-hidden={!refreshing}
      >
        <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-soft">
          <RefreshCw
            className={cn("h-5 w-5 text-primary", refreshing && "animate-spin")}
            style={refreshing ? undefined : { transform: `rotate(${pull * 4}deg)`, opacity: Math.min(1, pull / THRESHOLD) }}
          />
        </span>
      </div>
      {children}
    </div>
  );
}
