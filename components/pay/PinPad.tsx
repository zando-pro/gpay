"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Delete, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
import { BankLogo } from "@/components/common/BankLogo";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export interface PinPadProps {
  bankId: string;
  bankName: string;
  maskedAccount: string;
  /** e.g. "ENTER 6-DIGIT UPI PIN" */
  title: string;
  pinLength: number;
  lines?: { label: string; value: string }[];
  error?: string | null;
  /** Change this number to clear the entered digits (e.g. after a wrong PIN). */
  resetKey?: number;
  onSubmit: (pin: string) => void;
  onCancel: () => void;
  footerNote?: string;
  /** Small helper line under the PIN dots, e.g. the demo PIN. */
  hint?: string;
  /** Show the X (cancel) button in the header. Escape still cancels when hidden. */
  showClose?: boolean;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

/** Full-screen UPI PIN entry styled after the NPCI common-library PIN pad. */
export function PinPad({
  bankId,
  bankName,
  maskedAccount,
  title,
  pinLength,
  lines,
  error,
  resetKey = 0,
  onSubmit,
  onCancel,
  hint,
  showClose = true,
  footerNote ="UPI PIN will keep your account secure from unauthorised access. Do not share this PIN with anyone.",
}: PinPadProps) {
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    setPin("");
  }, [resetKey]);

  const press = useCallback(
    (d: string) => setPin((p) => (p.length < pinLength ? p + d : p)),
    [pinLength]
  );
  const back = useCallback(() => setPin((p) => p.slice(0, -1)), []);
  const complete = pin.length === pinLength;
  const submit = useCallback(() => {
    if (pin.length === pinLength) onSubmit(pin);
  }, [pin, pinLength, onSubmit]);

  // Make sure no input underneath keeps focus and receives the digits.
  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }, []);

  // Physical keyboard support (desktop).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") back();
      else if (e.key === "Enter") submit();
      else if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, back, submit, onCancel]);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background" role="dialog" aria-modal="true" aria-label={title}>
      {/* Bank header */}
      <div className={cn("flex items-center gap-2 border-b bg-card py-2", showClose ? "px-2" : "px-4")}>
        {showClose && (
          <button
            type="button"
            onClick={onCancel}
            className="tap inline-flex items-center justify-center rounded-full hover:bg-muted"
            aria-label="Cancel"
          >
            <X className="h-6 w-6" />
          </button>
        )}
        <BankLogo bankId={bankId} size={32} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{bankName}</p>
          <p className="text-xs text-muted-foreground">{maskedAccount}</p>
        </div>
        <LogoMark size={28} className="mr-2" />
      </div>

      {/* Payment summary */}
      {lines && lines.length > 0 && (
        <div className="space-y-1 bg-primary-soft px-5 py-3">
          {lines.map((l) => (
            <div key={l.label} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-muted-foreground">{l.label}</span>
              <span className="truncate font-semibold text-foreground">{l.value}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col items-center px-6 pt-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</p>

        <motion.div
          key={`${resetKey}-${error ?? ""}`}
          animate={error ? { x: [0, -10, 10, -8, 8, 0] } : undefined}
          transition={{ duration: 0.4 }}
          className="mt-6 flex items-center gap-3"
          aria-live="polite"
          aria-label={`${pin.length} of ${pinLength} digits entered`}
        >
          {Array.from({ length: pinLength }).map((_, i) => (
            <span key={i} className="flex h-9 w-7 flex-col items-center justify-end">
              <span className="mb-1 text-xl font-semibold">
                {i < pin.length ? (show ? pin[i] : "●") : ""}
              </span>
              <span className={cn("h-0.5 w-full rounded", i < pin.length ? "bg-primary" : "bg-muted-foreground/40")} />
            </span>
          ))}
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="tap ml-1 inline-flex items-center justify-center rounded-full text-primary"
            aria-label={show ? "Hide PIN" : "Show PIN"}
          >
            {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </motion.div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-destructive-soft px-3 py-2 text-center text-sm text-destructive">
            {error}
          </p>
        )}
        {hint && <p className="mt-4 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">{hint}</p>}

        <div className="mt-auto flex w-full flex-col items-center gap-2 pb-4">
          <p className="flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2 text-xs text-foreground/80">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            {footerNote}
          </p>
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-px bg-border safe-bottom" role="group" aria-label="PIN keypad">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className="h-16 bg-muted text-2xl font-medium text-foreground active:bg-secondary"
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          onClick={back}
          className="flex h-16 items-center justify-center bg-muted text-foreground active:bg-secondary"
          aria-label="Backspace"
        >
          <Delete className="h-7 w-7" />
        </button>
        <button
          type="button"
          onClick={() => press("0")}
          className="h-16 bg-muted text-2xl font-medium text-foreground active:bg-secondary"
        >
          0
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!complete}
          className="flex h-16 items-center justify-center bg-muted active:bg-secondary disabled:opacity-60"
          aria-label="Submit PIN"
        >
          <span
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-full",
              complete ? "bg-primary text-primary-foreground" : "bg-muted-foreground/30 text-background"
            )}
          >
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
        </button>
      </div>
    </div>
  );
}
