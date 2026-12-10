"use client";

import { useState } from "react";
import type { ScratchCard, Transaction } from "@/types";
import { defaultPinHint, useAppStore, type PaymentIntent } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatINR, maskAccount } from "@/lib/format";
import { playErrorTone, playSuccessChime, vibrate } from "@/lib/sound";
import { PinPad } from "./PinPad";
import { ProcessingScreen } from "./ProcessingScreen";
import { ResultScreen } from "./ResultScreen";

type Step = "pin" | "processing" | "result";

interface PaymentFlowProps {
  intent: PaymentIntent;
  /** User backed out of the PIN screen. */
  onCancel: () => void;
  /** User tapped Done on the result screen. */
  onFinished: (txn: Transaction) => void;
  successTitle?: string;
}

export const PROCESSING_MS = 1500;

/** UPI PIN → processing (1.5s) → success / failure, shared by every payment in the app. */
export function PaymentFlow({ intent, onCancel, onFinished, successTitle }: PaymentFlowProps) {
  const account = useAppStore((s) => s.accounts.find((a) => a.id === intent.accountId));
  const verifyPin = useAppStore((s) => s.verifyPin);
  const pay = useAppStore((s) => s.pay);
  const recordFailedPayment = useAppStore((s) => s.recordFailedPayment);

  const [step, setStep] = useState<Step>("pin");
  const [error, setError] = useState<string | null>(account?.locked ? "Your UPI PIN is locked. Reset it from Profile → Forgot UPI PIN." : null);
  const [resetKey, setResetKey] = useState(0);
  const [result, setResult] = useState<{ txn: Transaction; cardEarned?: ScratchCard } | null>(null);

  if (!account) return null;
  const bank = getBank(account.bankId);

  const submit = (pin: string) => {
    const check = verifyPin(account.id, pin);
    if (check.ok) {
      setError(null);
      setStep("processing");
      window.setTimeout(() => {
        const res = pay(intent);
        setResult(res);
        setStep("result");
        if (res.txn.status === "success") {
          playSuccessChime();
          vibrate([60, 40, 90]);
        } else {
          playErrorTone();
          vibrate(250);
        }
      }, PROCESSING_MS);
      return;
    }
    vibrate(120);
    if (check.reason === "wrong") {
      setError(`Incorrect UPI PIN. ${check.attemptsLeft} attempt${check.attemptsLeft === 1 ? "" : "s"} left.`);
      setResetKey((k) => k + 1);
      return;
    }
    const txn = recordFailedPayment(
      intent,
      "UPI PIN locked after 3 incorrect attempts. Reset your UPI PIN from Profile → Forgot UPI PIN."
    );
    playErrorTone();
    setResult({ txn });
    setStep("result");
  };

  if (step === "processing") return <ProcessingScreen amount={intent.amount} payeeName={intent.payee.name} />;

  if (step === "result" && result) {
    return (
      <ResultScreen
        txn={result.txn}
        account={account}
        cardEarned={result.cardEarned}
        successTitle={successTitle}
        onDone={() => onFinished(result.txn)}
        onRetry={
          account.locked
            ? undefined
            : () => {
                setResult(null);
                setError(null);
                setResetKey((k) => k + 1);
                setStep("pin");
              }
        }
      />
    );
  }

  return (
    <PinPad
      bankId={account.bankId}
      bankName={bank.name}
      maskedAccount={maskAccount(account.accountNumber)}
      title={`Enter ${account.pinLength}-digit UPI PIN`}
      pinLength={account.pinLength}
      lines={[
        { label: "To", value: intent.payee.name },
        { label: "Sending", value: formatINR(intent.amount) },
      ]}
      error={error}
      hint={defaultPinHint(account)}
      resetKey={resetKey}
      onSubmit={submit}
      onCancel={onCancel}
    />
  );
}
