"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScreenProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Where to go if there is no history to pop. */
  backHref?: string;
  onBack?: () => void;
  closeIcon?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  headerClassName?: string;
  hideHeader?: boolean;
  hideUPI?: boolean;
}

export function useGoBack(fallback = "/") {
  const router = useRouter();
  return () => {
    if (typeof window !== "undefined" && window.history.length > 1) router.back();
    else router.replace(fallback);
  };
}

/** A full-height app screen: sticky top app bar, scrollable body, optional pinned footer. */
export function Screen({
  title,
  subtitle,
  backHref = "/",
  onBack,
  closeIcon,
  actions,
  children,
  footer,
  className,
  bodyClassName,
  headerClassName,
  hideHeader,
  hideUPI,
}: ScreenProps) {
  const goBack = useGoBack(backHref);
  const BackIcon = closeIcon ? X : ArrowLeft;

  return (
    <div className={cn("flex h-full flex-col bg-background", className)}>
      {!hideHeader && (
        <header className={cn("safe-top z-10 flex h-16 shrink-0 items-center gap-1 bg-background px-1.5", headerClassName)}>
          <button
            type="button"
            onClick={onBack ?? goBack}
            className="tap inline-flex items-center justify-center rounded-full text-foreground hover:bg-muted"
            aria-label={closeIcon ? "Close" : "Back"}
          >
            <BackIcon className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1 px-1">
            {typeof title === "string" ? <h1 className="truncate pl-3 text-[22px] font-normal">{title}</h1> : title}
            {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      <main className={cn("relative flex-1 overflow-y-auto overscroll-contain", bodyClassName)}>{children}</main>
      {footer && <div className="shrink-0 border-t bg-background px-4 py-3 safe-bottom">{footer}</div>}
    </div>
  );
}
