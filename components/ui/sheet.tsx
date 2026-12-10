"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Returns the phone-frame element so overlays stay inside it on desktop. */
function useFrameContainer() {
  const [el, setEl] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => {
    setEl(document.getElementById("app-frame"));
  }, []);
  return el;
}

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  /** Plain sheet: no drag handle or close button, regular-weight title (e.g. "Select bank account"). */
  bare?: boolean;
}

/** Material-style modal bottom sheet. */
export function BottomSheet({ open, onOpenChange, title, description, children, className, bare }: BottomSheetProps) {
  const container = useFrameContainer();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[88%] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-8 pt-3 text-card-foreground shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300",
            className
          )}
        >
          {!bare && <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-muted-foreground/30" aria-hidden />}
          <div className={cn("flex items-start justify-between gap-3", bare ? "mb-2 pt-5" : "mb-3")}>
            <div>
              <Dialog.Title className={bare ? "text-[17px] font-normal" : "text-lg font-semibold"}>{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            {!bare && (
              <Dialog.Close className="tap -mr-2 -mt-1 inline-flex items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
              </Dialog.Close>
            )}
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
