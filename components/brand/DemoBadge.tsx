"use client";

import { FlaskConical } from "lucide-react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function DemoBadge({ compact = false, className }: { compact?: boolean; className?: string }) {
  const t = useT();
  return (
    <span
      role="note"
      aria-label="Demo app – no real money moves"
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border border-warning/40 bg-warning-soft font-medium text-warning",
        compact ? "px-2 py-0.5 text-[11px] uppercase tracking-wide" : "px-2.5 py-1 text-xs",
        className
      )}
    >
      <FlaskConical className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden />
      {compact ? "Demo" : t("demo")}
    </span>
  );
}
