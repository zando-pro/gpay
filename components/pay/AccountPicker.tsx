"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Plus } from "lucide-react";
import type { BankAccount } from "@/types";
import { BankLogo } from "@/components/common/BankLogo";
import { BottomSheet } from "@/components/ui/sheet";
import { getBank } from "@/data/banks";
import { shortAccount } from "@/lib/format";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

/** Compact "HDFC Bank •• 1234 ▾" chip that opens a bank-account chooser sheet. */
export function AccountPicker({
  value,
  onChange,
  exclude,
  label = "Choose account to pay with",
  forceOpen,
  onClose,
}: {
  value?: string;
  onChange: (id: string) => void;
  exclude?: string;
  label?: string;
  /** Render only the chooser sheet, already open (closing calls onClose). */
  forceOpen?: boolean;
  onClose?: () => void;
}) {
  const accounts = useAppStore((s) => s.accounts).filter((a) => a.id !== exclude);
  const [openState, setOpenState] = useState(false);
  const open = forceOpen || openState;
  const setOpen = (v: boolean) => {
    setOpenState(v);
    if (!v) onClose?.();
  };
  const selected: BankAccount | undefined = accounts.find((a) => a.id === value) ?? accounts[0];

  if (!selected) return null;
  const bank = getBank(selected.bankId);

  return (
    <>
      {!forceOpen && (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="tap inline-flex items-center gap-2 rounded-full border bg-card py-1.5 pl-1.5 pr-3 text-sm hover:bg-muted"
        aria-label={`Paying from ${bank.name} ${shortAccount(selected.accountNumber)}. Change account`}
      >
        <BankLogo bankId={selected.bankId} size={28} className="rounded-full" />
        <span className="font-medium">{bank.name}</span>
        <span className="text-muted-foreground">{shortAccount(selected.accountNumber)}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>
      )}

      <BottomSheet open={open} onOpenChange={setOpen} title={label}>
        <ul className="space-y-1">
          {accounts.map((a) => {
            const b = getBank(a.bankId);
            const active = a.id === selected.id;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(a.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-muted",
                    active && "bg-primary-soft"
                  )}
                >
                  <BankLogo bankId={a.bankId} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{b.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {a.type} {shortAccount(a.accountNumber)}
                      {a.isPrimary ? " · Primary" : ""}
                      {a.locked ? " · PIN locked" : ""}
                    </span>
                  </span>
                  {active && <Check className="h-5 w-5 text-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
        <Link
          href="/profile/banks"
          className="mt-3 flex items-center gap-3 rounded-2xl p-3 font-medium text-primary hover:bg-muted"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft">
            <Plus className="h-5 w-5" />
          </span>
          Add bank account
        </Link>
      </BottomSheet>
    </>
  );
}
