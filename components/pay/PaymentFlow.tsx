"use client";

import { useEffect, useRef, useState } from "react";
import type { ScratchCard, Transaction } from "@/types";
import { defaultPinHint, useAppStore, type PaymentIntent } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatINR, maskAccount } from "@/lib/format";
import { playErrorTone, playSuccessChime, vibrate } from "@/lib/sound";
import { PinPad } from "./PinPad";
import { useBiometricCheck } from "./useBiometricCheck";
import { ProcessingScreen } from "./ProcessingScreen";
import { ResultScreen } from "./ResultScreen";
import { BLOCKED_MESSAGE, BLOCKED_TITLE, BlockedSheet } from "./BlockedSheet";

type Step = "auth" | "processing" | "result" | "blocked";

interface PaymentFlowProps {
  intent: PaymentIntent;
  /** User backed out of the fingerprint / PIN screen. */
  onCancel: () => void;
  /** User tapped Done on the result screen. */
  onFinished: (txn: Transaction) => void;
  successTitle?: string;
}

export const PROCESSING_MS = 1500;

/** Fingerprint (or UPI PIN) → processing (1.5s) → success / failure, shared by every payment in the app. */
export function PaymentFlow({ intent, onCancel, onFinished, successTitle }: PaymentFlowProps) {
  const account = useAppStore((s) => s.accounts.find((a) => a.id === intent.accountId));
  const verifyPin = useAppStore((s) => s.verifyPin);
  const pay = useAppStore((s) => s.pay);
  const recordFailedPayment = useAppStore((s) => s.recordFailedPayment);
  const paymentsDisabled = useAppStore((s) => !!s.settings.paymentsDisabled);

  const [step, setStep] = useState<Step>("auth");
  const [error, setError] = useState<string | null>(account?.locked ? "Your UPI PIN is locked. Reset it from Profile → Forgot UPI PIN." : null);
  const [resetKey, setResetKey] = useState(0);
  const [result, setResult] = useState<{ txn: Transaction; cardEarned?: ScratchCard } | null>(null);

  // The phone's fingerprint prompt; the UPI PIN pad only when there is no sensor or the PIN is locked.
  const bio = useBiometricCheck();
  const useFingerprint = !!account && !account.locked && bio.available === true;
  const prompted = useRef(false);

  const proceed = () => {
    setError(null);
    setStep("processing");
    window.setTimeout(() => {
      // Settings → Disable payments: nothing is debited, the "blocked by the bank" sheet opens instead.
      if (paymentsDisabled) {
        recordFailedPayment(intent, `${BLOCKED_TITLE}. ${BLOCKED_MESSAGE}`);
        playErrorTone();
        vibrate(250);
        setStep("blocked");
        return;
      }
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
  };

  // Fingerprint OK -> pay; cancelled or not recognised -> back to the amount screen, nothing sent.
  // No sensor -> `available` turns false and the PIN pad shows instead.
  const runFingerprint = async () => {
    const res = await bio.run();
    if (res === "ok") proceed();
    else if (res === "cancelled") onCancel();
  };

  // Show the phone's prompt as soon as Pay is tapped.
  useEffect(() => {
    if (step === "auth" && useFingerprint && !prompted.current) {
      prompted.current = true;
      void runFingerprint();
    }
  });

  if (!account) return null;
  const bank = getBank(account.bankId);

  const submit = (pin: string) => {
    const check = verifyPin(account.id, pin);
    if (check.ok) {
      proceed();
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

  // Dismiss goes back to the amount screen.
  if (step === "blocked") return <BlockedSheet open bankId={account.bankId} onDismiss={onCancel} />;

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
                prompted.current = false;
                setStep("auth");
              }
        }
      />
    );
  }

  const lines = [
    { label: "To", value: intent.payee.name },
    { label: "Sending", value: formatINR(intent.amount) },
  ];

  // The phone's own fingerprint dialog is on screen; nothing of ours to draw.
  if (useFingerprint) return null;
  // Still checking whether the device has a fingerprint sensor (a few milliseconds).
  if (!account.locked && bio.available === null) return null;

  return (
    <PinPad
      bankId={account.bankId}
      bankName={bank.name}
      maskedAccount={maskAccount(account.accountNumber)}
      title={`Enter ${account.pinLength}-digit UPI PIN`}
      pinLength={account.pinLength}
      lines={lines}
      error={error}
      hint={defaultPinHint(account)}
      resetKey={resetKey}
      onSubmit={submit}
      onCancel={onCancel}
    />
  );
}
