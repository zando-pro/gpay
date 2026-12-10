"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, MoreVertical, UserRoundCheck, X } from "lucide-react";
import { useGoBack } from "@/components/layout/Screen";
import { SelfTransferPicker } from "@/components/pay/SelfTransferPicker";
import { PaymentFlow } from "@/components/pay/PaymentFlow";
import { useAppStore, type PaymentIntent } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { sanitizeAmountInput, shortAccount } from "@/lib/format";
import { comingSoon } from "@/lib/soon";
import { cn } from "@/lib/utils";

function AmountStep({ fromId, toId }: { fromId: string; toId: string }) {
  const router = useRouter();
  const goBack = useGoBack("/self-transfer");
  const accounts = useAppStore((s) => s.accounts);
  const user = useAppStore((s) => s.user);
  const [amount, setAmount] = useState("");
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const from = accounts.find((a) => a.id === fromId);
  const to = accounts.find((a) => a.id === toId);
  const value = Number(amount || "0");
  const valid = value >= 1 && !!from && !!to;
  const toBank = to ? getBank(to.bankId) : undefined;
  const fromBank = from ? getBank(from.bankId) : undefined;
  const display = amount ? Number(amount.split(".")[0] || "0").toLocaleString("en-IN") + (amount.includes(".") ? `.${amount.split(".")[1]}` : "") : "";

  return (
    <div className="relative flex h-full flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Close">
          <X className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="More options">
          <MoreVertical className="h-6 w-6" />
        </button>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#d3e3fd] text-[#0b57d0]">
          <UserRoundCheck className="h-5 w-5" />
        </span>
        <p className="mt-3 text-[17px] tracking-wide">Transferring to {toBank?.name}</p>
        <p className="mt-0.5 text-[15px] text-muted-foreground">
          {to ? shortAccount(to.accountNumber) : ""} · from {fromBank?.name} {from ? shortAccount(from.accountNumber) : ""}
        </p>
        <label htmlFor="st-amount" className="mt-4 flex items-center" onClick={() => inputRef.current?.focus()}>
          <span className="sr-only">Amount in rupees</span>
          <span className={cn("mr-1.5 text-[34px] font-normal", amount ? "text-foreground" : "text-muted-foreground")}>₹</span>
          <input
            ref={inputRef}
            id="st-amount"
            autoFocus
            inputMode="decimal"
            value={display}
            onChange={(e) => setAmount(sanitizeAmountInput(e.target.value.replace(/,/g, "")))}
            placeholder="0"
            style={{ width: `${Math.max(1, display.length || 1) * 0.6 + 0.2}em` }}
            className="min-w-[0.8em] bg-transparent text-[56px] font-normal leading-none outline-none placeholder:text-muted-foreground"
          />
        </label>
      </main>
      <button
        type="button"
        disabled={!valid}
        onClick={() => {
          if (!from || !to || !toBank) return;
          setIntent({
            amount: value,
            accountId: from.id,
            toAccountId: to.id,
            kind: "self",
            note: "Self transfer",
            payee: { name: `${toBank.name} ${shortAccount(to.accountNumber)}`, upiId: user?.upiId ?? "self" },
          });
        }}
        className="absolute bottom-5 right-5 inline-flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg disabled:opacity-40"
        aria-label="Transfer"
      >
        <ArrowRight className="h-6 w-6" />
      </button>
      {intent && (
        <PaymentFlow intent={intent} successTitle="Transferred to" onCancel={() => setIntent(null)} onFinished={() => router.replace("/money")} />
      )}
    </div>
  );
}

function SelfTransferInner() {
  const params = useSearchParams();
  const goBack = useGoBack("/");
  const step = params.get("step");
  const from = params.get("from");
  const to = params.get("to");

  if (step === "amount" && from && to) return <AmountStep fromId={from} toId={to} />;

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="More options">
          <MoreVertical className="h-6 w-6" />
        </button>
      </header>
      <SelfTransferPicker />
    </div>
  );
}

export default function SelfTransferPage() {
  return (
    <Suspense fallback={null}>
      <SelfTransferInner />
    </Suspense>
  );
}
