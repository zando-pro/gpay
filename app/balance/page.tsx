"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Lock, MoreVertical, Plus, RefreshCw } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { CountUp } from "@/components/common/CountUp";
import { PinPad } from "@/components/pay/PinPad";
import { useBiometricCheck } from "@/components/pay/useBiometricCheck";
import { ProcessingScreen } from "@/components/pay/ProcessingScreen";
import { Button } from "@/components/ui/button";
import { defaultPinHint, useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatTime, maskAccount } from "@/lib/format";
import { sleep } from "@/lib/utils";
import { vibrate } from "@/lib/sound";
import { useT } from "@/lib/i18n";
import { comingSoon } from "@/lib/soon";

function MoreButton() {
  return (
    <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full" aria-label="More options">
      <MoreVertical className="h-5 w-5" />
    </button>
  );
}

type Stage =
  | { kind: "list" }
  | { kind: "pin"; id: string }
  | { kind: "loading"; id: string }
  | { kind: "reveal"; id: string; at: string };

export default function BalancePage() {
  const t = useT();
  const accounts = useAppStore((s) => s.accounts);
  const verifyPin = useAppStore((s) => s.verifyPin);
  const [stage, setStage] = useState<Stage>({ kind: "list" });
  const [error, setError] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  // The phone's fingerprint prompt, used instead of the UPI PIN when the device has one.
  const bio = useBiometricCheck();

  const active = stage.kind !== "list" ? accounts.find((a) => a.id === stage.id) : undefined;

  const showBalance = async (id: string) => {
    setError(null);
    setStage({ kind: "loading", id });
    await sleep(1200);
    vibrate(40);
    setStage({ kind: "reveal", id, at: new Date().toISOString() });
  };

  const openPin = (id: string, pinError: string | null = null) => {
    setError(pinError);
    setStage({ kind: "pin", id });
  };

  /** Tap on a bank: phone fingerprint prompt straight away (cancelled = stay on the list). */
  const openAccount = async (id: string, locked: boolean) => {
    if (locked) return openPin(id, "UPI PIN is locked. Reset it from Settings → Forgot UPI PIN.");
    if (!bio.available) return openPin(id);
    const res = await bio.run();
    if (res === "ok") await showBalance(id);
    else if (res === "unavailable") openPin(id);
  };

  // Opened from a bank account elsewhere (/balance?account=<id>): check that account straight away.
  const deepLinked = useRef(false);
  useEffect(() => {
    if (deepLinked.current || bio.available === null) return;
    const id = new URLSearchParams(window.location.search).get("account");
    const acc = id ? accounts.find((a) => a.id === id) : undefined;
    if (id && !acc) return; // accounts may still be loading from storage
    deepLinked.current = true;
    if (!acc) return;
    window.history.replaceState(null, "", "/balance");
    void openAccount(acc.id, acc.locked);
  });

  const submit = async (pin: string) => {
    if (!active) return;
    const res = verifyPin(active.id, pin);
    if (res.ok) {
      await showBalance(active.id);
    } else if (res.reason === "wrong") {
      setError(`Incorrect UPI PIN. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? "" : "s"} left.`);
      setResetKey((k) => k + 1);
      vibrate(120);
    } else {
      setError("UPI PIN locked after 3 incorrect attempts. Reset it from Profile → Forgot UPI PIN.");
      setResetKey((k) => k + 1);
    }
  };

  return (
    <Screen title={stage.kind === "reveal" ? t("checkBalance") : ""} actions={<MoreButton />}>
      {stage.kind === "reveal" && active ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-5 py-8">
          <div className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1A73E8] to-[#0B4FB3] p-6 text-white shadow-lift">
            <div className="flex items-center gap-3">
              <BankLogo bankId={active.bankId} size={44} className="ring-2 ring-white/40" />
              <div>
                <p className="font-medium">{getBank(active.bankId).name}</p>
                <p className="text-sm opacity-80">
                  {active.type} account · {maskAccount(active.accountNumber)}
                </p>
              </div>
            </div>
            <p className="mt-8 text-sm opacity-80">Available balance</p>
            <CountUp value={active.balance} className="mt-1 block text-[40px] font-semibold tracking-tight" />
            <p className="mt-6 flex items-center gap-1.5 text-xs opacity-80">
              <RefreshCw className="h-3.5 w-3.5" /> Updated at {formatTime(stage.at)}
            </p>
          </div>
          <div className="mt-6 flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setStage({ kind: "list" })}>
              Other accounts
            </Button>
            <Button asChild className="flex-1">
              <Link href="/history">{t("history")}</Link>
            </Button>
          </div>
        </motion.div>
      ) : (
        <div className="pb-10">
          <h1 className="px-5 pb-6 pt-2 text-[26px] font-normal">Check balance</h1>
          <ul>
            {accounts.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => void openAccount(a.id, a.locked)}
                  className="flex min-h-[67px] w-full items-center gap-4 px-5 text-left hover:bg-muted"
                >
                  <BankLogo bankId={a.bankId} size={50} width={80} logoScale={0.98} className="rounded-[3px]" />
                  <span className="min-w-0 flex-1 text-[16px] font-normal">
                    {getBank(a.bankId).name} {a.accountNumber.slice(-4)}
                  </span>
                  {a.locked && <Lock className="h-5 w-5 text-destructive" />}
                </button>
              </li>
            ))}
          </ul>
          <Link href="/profile/banks" className="mx-5 mt-4 inline-flex min-h-[48px] items-center gap-2 text-[16px] text-primary">
            <Plus className="h-5 w-5" /> Add bank account
          </Link>
        </div>
      )}

      {stage.kind === "pin" && active && (
        <PinPad
          bankId={active.bankId}
          bankName={getBank(active.bankId).name}
          maskedAccount={maskAccount(active.accountNumber)}
          title={`Enter ${active.pinLength}-digit UPI PIN`}
          pinLength={active.pinLength}
          lines={[{ label: "Request", value: "Balance enquiry" }]}
          error={error}
          hint={defaultPinHint(active)}
          resetKey={resetKey}
          onSubmit={submit}
          onCancel={() => setStage({ kind: "list" })}
          showClose={false}
        />
      )}
      {stage.kind === "loading" && <ProcessingScreen label="Fetching balance" />}
    </Screen>
  );
}
