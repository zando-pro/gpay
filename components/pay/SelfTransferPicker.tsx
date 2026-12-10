"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronUp, Landmark } from "lucide-react";
import { BankLogo } from "@/components/common/BankLogo";
import { useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { cn } from "@/lib/utils";
import type { BankAccount } from "@/types";

function AccountRow({ a, selected, onSelect }: { a: BankAccount; selected: boolean; onSelect: () => void }) {
  const bank = getBank(a.bankId);
  return (
    <li>
      <button type="button" onClick={onSelect} role="radio" aria-checked={selected} className="flex min-h-[64px] w-full items-center gap-4 px-[22px] text-left hover:bg-muted">
        <BankLogo bankId={a.bankId} size={40} width={60} logoScale={0.9} className="rounded-[3px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-medium tracking-wider">
            {bank.name} ••••{a.accountNumber.slice(-4)}
          </span>
          <span className="block text-[13px] text-muted-foreground">{a.type} account</span>
        </span>
        {selected ? (
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </span>
        ) : (
          <span className="h-5 w-5 rounded-full border-2 border-foreground/80" />
        )}
      </button>
    </li>
  );
}

/** "From" and "to" account lists for a self transfer, then Next → amount. */
export function SelfTransferPicker({ title }: { title?: string }) {
  const router = useRouter();
  const accounts = useAppStore((s) => s.accounts);
  const [from, setFrom] = useState(accounts.find((a) => a.isPrimary)?.id ?? accounts[0]?.id);
  const [to, setTo] = useState(accounts.find((a) => a.id !== from)?.id);
  const [fromOpen, setFromOpen] = useState(true);
  const [toOpen, setToOpen] = useState(true);

  const toList = accounts.filter((a) => a.id !== from);
  const toId = toList.some((a) => a.id === to) ? to : toList[0]?.id;
  const fromAcc = accounts.find((a) => a.id === from);
  const toAcc = accounts.find((a) => a.id === toId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <main className="flex-1 overflow-y-auto pb-6">
        <h2 className="px-[22px] pb-4 pt-6 text-[22px] font-normal">{title ?? "Self transfer"}</h2>

        <button type="button" onClick={() => setFromOpen((v) => !v)} className="flex w-full items-center justify-between px-[22px] py-2 text-[13px]" aria-expanded={fromOpen}>
          Select bank account to transfer from
          {fromOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <ul role="radiogroup" aria-label="Transfer from">
          {(fromOpen ? accounts : fromAcc ? [fromAcc] : []).map((a) => (
            <AccountRow key={a.id} a={a} selected={a.id === from} onSelect={() => setFrom(a.id)} />
          ))}
          {fromOpen && (
            <li>
              <Link href="/profile/banks" className="flex min-h-[64px] items-center gap-4 px-[22px] text-[17px] text-primary hover:bg-muted">
                <span className="inline-flex h-[44px] w-[60px] items-center justify-center rounded border border-dashed border-primary">
                  <Landmark className="h-6 w-6" />
                </span>
                Add bank account
              </Link>
            </li>
          )}
        </ul>

        <div className="my-3 h-px bg-border" />

        <button type="button" onClick={() => setToOpen((v) => !v)} className="flex w-full items-center justify-between px-[22px] py-2 text-[13px]" aria-expanded={toOpen}>
          Select bank account to transfer to
          {toOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        <ul role="radiogroup" aria-label="Transfer to">
          {(toOpen ? toList : toAcc ? [toAcc] : []).map((a) => (
            <AccountRow key={a.id} a={a} selected={a.id === toId} onSelect={() => setTo(a.id)} />
          ))}
        </ul>
        {toList.length === 0 && <p className="px-[22px] py-4 text-[15px] text-muted-foreground">Add another bank account to use self transfer.</p>}
      </main>

      <div className="shrink-0 px-[22px] pb-6 pt-2 safe-bottom">
        <button
          type="button"
          disabled={!fromAcc || !toAcc}
          onClick={() => router.push(`/self-transfer?step=amount&from=${from}&to=${toId}`)}
          className={cn("h-[34px] w-full rounded-full bg-primary text-[15px] font-medium text-primary-foreground disabled:opacity-40")}
        >
          Next
        </button>
      </div>
    </div>
  );
}
