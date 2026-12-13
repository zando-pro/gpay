"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BankLogo } from "@/components/common/BankLogo";
import { getBank } from "@/data/banks";

export const BLOCKED_TITLE = "This account has been blocked by your bank";
export const BLOCKED_MESSAGE = "Your money has not been debited.";
export const BLOCKED_HELP =
  "Please contact your bank's customer care or visit your nearest branch to unblock your account before trying again.";

/** Keeps the sheet inside the phone frame on desktop. */
function useFrameContainer() {
  const [el, setEl] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => setEl(document.getElementById("app-frame")), []);
  return el;
}

/**
 * Dark payment-failed sheet shown when payments are disabled in Settings:
 * red alert box, light-blue Dismiss pill, "Powered by UPI | <bank>" footer.
 */
export function BlockedSheet({ open, bankId, onDismiss }: { open: boolean; bankId: string; onDismiss: () => void }) {
  const container = useFrameContainer();
  const bank = getBank(bankId);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onDismiss()}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-[24px] bg-[#1F1F1F] px-5 pt-6 pb-[calc(2.25rem+env(safe-area-inset-bottom))] text-[#E3E3E3] shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300">
          <div className="flex gap-4 rounded-[18px] bg-[#601410] px-5 py-5">
            <span
              aria-hidden
              className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#F2B8B5] text-[14px] font-bold leading-none text-[#F2B8B5]"
            >
              !
            </span>
            <div className="min-w-0">
              <Dialog.Title className="text-[18px] font-medium leading-snug text-[#F9DEDC]">{BLOCKED_TITLE}</Dialog.Title>
              <Dialog.Description className="mt-2 text-[15px] leading-relaxed text-[#F9DEDC]/85">{BLOCKED_MESSAGE}</Dialog.Description>
              <p className="mt-2 text-[15px] leading-relaxed text-[#F9DEDC]/85">{BLOCKED_HELP}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="mt-8 flex h-[42px] w-full items-center justify-center rounded-full bg-[#A8C7FA] text-[15px] font-medium text-[#062E6F] active:opacity-90"
          >
            Dismiss
          </button>

          <div className="mt-6 flex flex-col items-center gap-1">
            <span className="text-[13px] text-[#C4C7C5]">Powered by</span>
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/upi-white.png" alt="UPI" width={46} height={17} style={{ width: 46, height: "auto" }} className="opacity-80" />
              <BankLogo bankId={bankId} size={20} className="rounded-full" />
              <span className="text-[16px] font-bold text-[#C4C7C5]">{bank.short}</span>
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
