"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { PinPad } from "@/components/pay/PinPad";
import { SetPinFlow } from "@/components/bank/SetPinFlow";
import { defaultPinHint, useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { maskAccount } from "@/lib/format";

type Stage = { kind: "pick" } | { kind: "old"; id: string } | { kind: "new"; id: string; oldPin?: string };

export function PinManager({ mode }: { mode: "change" | "forgot" }) {
  const router = useRouter();
  const accounts = useAppStore((s) => s.accounts);
  const verifyPin = useAppStore((s) => s.verifyPin);
  const resetPin = useAppStore((s) => s.resetPin);
  const [stage, setStage] = useState<Stage>(() =>
    accounts.length === 1 ? (mode === "forgot" ? { kind: "new", id: accounts[0].id } : { kind: "old", id: accounts[0].id }) : { kind: "pick" }
  );
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const acc = stage.kind !== "pick" ? accounts.find((a) => a.id === stage.id) : undefined;
  const title = mode === "forgot" ? "Forgot UPI PIN" : "Change UPI PIN";
  const leave = () => (accounts.length === 1 ? router.back() : setStage({ kind: "pick" }));

  if (acc && stage.kind === "old") {
    return (
      <PinPad
        bankId={acc.bankId}
        bankName={getBank(acc.bankId).name}
        maskedAccount={maskAccount(acc.accountNumber)}
        title={`Enter current ${acc.pinLength}-digit UPI PIN`}
        pinLength={acc.pinLength}
        error={acc.locked ? "UPI PIN is locked. Use Forgot UPI PIN to reset it." : error}
        hint={defaultPinHint(acc)}
        resetKey={resetKey}
        onCancel={leave}
        onSubmit={(pin) => {
          const res = verifyPin(acc.id, pin);
          if (res.ok) {
            setError(null);
            setStage({ kind: "new", id: acc.id, oldPin: pin });
          } else {
            setError(res.reason === "wrong" ? `Incorrect UPI PIN. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? "" : "s"} left.` : "UPI PIN locked. Use Forgot UPI PIN to reset it.");
            setResetKey((k) => k + 1);
          }
        }}
      />
    );
  }

  if (acc && stage.kind === "new") {
    return (
      <Screen title={title} onBack={leave}>
        <div className="px-5 py-4">
          <SetPinFlow
            bankId={acc.bankId}
            maskedAccount={maskAccount(acc.accountNumber)}
            heading={title}
            skipCard={mode === "change"}
            defaultLength={acc.pinLength}
            onCancel={leave}
            onComplete={(pin, len) => {
              // Change: current PIN was already verified on the previous pad. Forgot: verified via debit card.
              resetPin(acc.id, pin, len);
              toast.success(`UPI PIN ${mode === "forgot" ? "reset" : "changed"} for ${getBank(acc.bankId).name}`);
              router.replace("/profile");
            }}
          />
        </div>
      </Screen>
    );
  }

  return (
    <Screen title={title} backHref="/profile">
      <p className="px-5 pb-2 pt-1 text-sm text-muted-foreground">Select the bank account.</p>
      <ul className="space-y-2 px-4">
        {accounts.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStage(mode === "forgot" ? { kind: "new", id: a.id } : { kind: "old", id: a.id });
              }}
              className="flex w-full items-center gap-3 rounded-3xl border bg-card p-4 text-left hover:bg-muted"
            >
              <BankLogo bankId={a.bankId} size={40} />
              <span className="flex-1">
                <span className="block font-medium">{getBank(a.bankId).name}</span>
                <span className="block text-sm text-muted-foreground">{maskAccount(a.accountNumber)}</span>
              </span>
              {a.locked ? <Lock className="h-5 w-5 text-destructive" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
