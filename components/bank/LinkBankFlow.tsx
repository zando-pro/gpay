"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageSquareText } from "lucide-react";
import { BankPicker } from "./BankPicker";
import { SetPinFlow } from "./SetPinFlow";
import { BankLogo } from "@/components/common/BankLogo";
import { Button } from "@/components/ui/button";
import { getBank } from "@/data/banks";
import { formatPhone } from "@/lib/format";
import { randomDigits } from "@/lib/ids";

type Stage = "pick" | "linking" | "found" | "pin";

interface LinkBankFlowProps {
  phone: string;
  onComplete: (bankId: string, pin: string, pinLength: 4 | 6, accountNumber: string) => void;
  onStageChange?: (stage: Stage) => void;
}

/** Select bank → mock SMS verification → account found → set UPI PIN. */
export function LinkBankFlow({ phone, onComplete, onStageChange }: LinkBankFlowProps) {
  const [stage, setStage] = useState<Stage>("pick");
  const [bankId, setBankId] = useState<string | null>(null);
  const accountNumber = useMemo(() => String(1 + Math.floor(Math.random() * 9)) + randomDigits(11), []);
  const last4 = accountNumber.slice(-4);

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  useEffect(() => {
    if (stage !== "linking") return;
    const t = setTimeout(() => setStage("found"), 1800);
    return () => clearTimeout(t);
  }, [stage]);

  if (stage === "pick" || !bankId) {
    return (
      <BankPicker
        onSelect={(id) => {
          setBankId(id);
          setStage("linking");
        }}
      />
    );
  }

  const bank = getBank(bankId);

  if (stage === "linking") {
    return (
      <div className="flex flex-col items-center gap-5 py-10 text-center" role="status" aria-live="polite">
        <div className="relative">
          <BankLogo bankId={bankId} size={64} />
          <motion.span
            className="absolute -inset-3 rounded-2xl border-2 border-primary"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
          />
        </div>
        <div>
          <p className="font-medium">Verifying your mobile number</p>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <MessageSquareText className="h-4 w-4" /> Sending SMS from {formatPhone(phone)}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Finding accounts linked with {bank.name}…</p>
      </div>
    );
  }

  if (stage === "found") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-success">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-sm font-medium">1 account found</span>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft">
          <BankLogo bankId={bankId} size={48} />
          <div className="flex-1">
            <p className="font-medium">{bank.name}</p>
            <p className="text-sm text-muted-foreground">Savings account · XXXX{last4}</p>
          </div>
        </div>
        <Button className="w-full" onClick={() => setStage("pin")}>
          Set UPI PIN
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => setStage("pick")}>
          Choose a different bank
        </Button>
      </div>
    );
  }

  return (
    <SetPinFlow
      bankId={bankId}
      maskedAccount={`XXXX${last4}`}
      onCancel={() => setStage("found")}
      onComplete={(pin, len) => onComplete(bankId, pin, len, accountNumber)}
    />
  );
}
