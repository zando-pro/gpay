"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Lock, MoreVertical, Plus } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { TxnIcon } from "@/components/history/TxnRow";
import { PinPad } from "@/components/pay/PinPad";
import { useBiometricCheck } from "@/components/pay/useBiometricCheck";
import { ProcessingScreen } from "@/components/pay/ProcessingScreen";
import { defaultPinHint, useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { BRAND } from "@/lib/brand";
import { formatAmount, formatINR, maskAccount } from "@/lib/format";
import { cn, sleep } from "@/lib/utils";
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

/** "19 June" (with the year when it isn't this year). */
function rowDate(iso: string) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-IN", sameYear ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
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

  const transactions = useAppStore((s) => s.transactions);
  const contacts = useAppStore((s) => s.contacts);

  const active = stage.kind !== "list" ? accounts.find((a) => a.id === stage.id) : undefined;
  // Completed payments in and out of the account being shown, newest first.
  const accountTxns = active
    ? transactions
        .filter((tx) => tx.status === "success" && (tx.accountId === active.id || tx.toAccountId === active.id))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 10)
    : [];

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
    <Screen
      actions={<MoreButton />}
      onBack={stage.kind === "reveal" ? () => setStage({ kind: "list" }) : undefined}
    >
      {stage.kind === "reveal" && active ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="pb-10">
          <h1 className="px-5 pb-5 pt-1 text-[28px] font-normal">Bank balance</h1>

          {/* Balance card: static amount on top, bank + account type bottom-left, bank logo bottom-right. */}
          <div className="mx-4 rounded-[22px] bg-surface px-5 pb-5 pt-6">
            <p className="flex items-baseline font-normal leading-none tracking-tight">
              <span className="text-[27px]">₹</span>
              <span className="text-[42px]">{formatINR(active.balance).replace(/^₹/, "")}</span>
            </p>
            <div className="mt-12 flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium">
                  {getBank(active.bankId).name} ••••{active.accountNumber.slice(-4)}
                </p>
                <p className="mt-0.5 text-[13px] font-medium text-muted-foreground">{active.type} account</p>
              </div>
              <BankLogo bankId={active.bankId} size={40} width={66} logoScale={0.9} className="rounded-[4px]" />
            </div>
          </div>
          <p className="mx-5 mt-2 text-[11px] text-muted-foreground">{BRAND.UPILabel}</p>

          <div className="mt-6 flex items-center justify-between px-5">
            <h2 className="text-[22px] font-normal">Transaction history</h2>
            <Link href="/history" className="tap inline-flex items-center gap-1 text-[15px] font-medium text-primary">
              See all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {accountTxns.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">No transactions on this account yet</p>
          ) : (
            <ul className="mt-2">
              {accountTxns.map((tx) => {
                const credit = tx.direction === "received" || (tx.kind === "self" && tx.toAccountId === active.id);
                return (
                  <li key={tx.id}>
                    <Link href={`/receipt/${tx.id}`} className="flex min-h-[76px] items-center gap-4 px-5 py-2 hover:bg-muted">
                      <TxnIcon txn={tx} contact={contacts.find((c) => c.id === tx.contactId)} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-normal uppercase leading-snug text-foreground/90">{tx.counterpartyName}</span>
                        <span className="mt-0.5 block text-[14px] font-medium text-foreground/70">{rowDate(tx.createdAt)}</span>
                      </span>
                      <span className={cn("self-start pt-2 text-[16px] font-medium", credit ? "text-success" : "text-foreground/80")}>
                        {credit ? "+ " : ""}
                        {formatAmount(tx.amount)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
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
