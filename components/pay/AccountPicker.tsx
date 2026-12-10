"use client";

import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { BankAccount } from "@/types";
import { BankLogo } from "@/components/common/BankLogo";
import { BottomSheet } from "@/components/ui/sheet";
import { getBank } from "@/data/banks";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

/** Small wide logo tile used in bank rows and chips ("[logo] Canara Bank 0194"). */
export function BankTile({ bankId, className }: { bankId: string; className?: string }) {
  return <BankLogo bankId={bankId} size={22} width={36} logoScale={0.98} className={cn("rounded-[3px]", className)} />;
}

/**
 * "[logo] Canara Bank 0194 >" chip that opens the "Select bank account" sheet:
 * radio rows, the choice is applied with Done.
 */
export function AccountPicker({
  value,
  onChange,
  exclude,
  label = "Select bank account",
  forceOpen,
  onClose,
  chipClassName,
}: {
  value?: string;
  onChange: (id: string) => void;
  exclude?: string;
  label?: string;
  /** Render only the chooser sheet, already open (closing calls onClose). */
  forceOpen?: boolean;
  onClose?: () => void;
  chipClassName?: string;
}) {
  const accounts = useAppStore((s) => s.accounts).filter((a) => a.id !== exclude);
  const [openState, setOpenState] = useState(false);
  const open = forceOpen || openState;
  const selected: BankAccount | undefined = accounts.find((a) => a.id === value) ?? accounts[0];
  const [pending, setPending] = useState(selected?.id);

  // Each time the sheet opens, start from the current choice.
  useEffect(() => {
    if (open) setPending(selected?.id);
  }, [open, selected?.id]);

  const setOpen = (v: boolean) => {
    setOpenState(v);
    if (!v) onClose?.();
  };

  if (!selected) return null;
  const bank = getBank(selected.bankId);

  return (
    <>
      {!forceOpen && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn("tap inline-flex items-center gap-2.5 text-[15px]", chipClassName)}
          aria-label={`${bank.name} ${selected.accountNumber.slice(-4)}. Change bank account`}
        >
          <BankTile bankId={selected.bankId} />
          {bank.name} {selected.accountNumber.slice(-4)}
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      <BottomSheet open={open} onOpenChange={setOpen} title={label} bare>
        <ul role="radiogroup" aria-label={label} className="-mx-5">
          {accounts.map((a) => {
            const checked = a.id === pending;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setPending(a.id)}
                  className="flex min-h-[52px] w-full items-center gap-[18px] px-5 text-left hover:bg-muted"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                      checked ? "border-primary" : "border-muted-foreground"
                    )}
                  >
                    {checked && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                  <BankTile bankId={a.bankId} />
                  <span className="min-w-0 flex-1 truncate text-[16px]">
                    {getBank(a.bankId).name} {a.accountNumber.slice(-4)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (pending) onChange(pending);
              setOpen(false);
            }}
            className="tap rounded-full px-3 text-[15px] font-medium text-primary hover:bg-muted"
          >
            Done
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
