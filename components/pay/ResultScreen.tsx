"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Gift, MoreVertical, Share2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import type { BankAccount, ScratchCard, Transaction } from "@/types";
import { UPIBadge } from "@/components/brand/UPIBadge";
import { formatDateTime, formatINR } from "@/lib/format";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { useAllowScreenshot } from "@/lib/screenshot";

interface ResultScreenProps {
  txn: Transaction;
  account?: BankAccount;
  cardEarned?: ScratchCard;
  successTitle?: string;
  onDone: () => void;
  onRetry?: () => void;
}

function AnimatedTick({ success }: { success: boolean }) {
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      {success && (
        <motion.span
          className="absolute inset-0 rounded-full bg-[#0b57d0]/30"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.35 }}
        />
      )}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className={cn(
          "flex h-[92px] w-[92px] items-center justify-center rounded-full text-white",
          success ? "bg-[#0b57d0]" : "bg-[#B3261E]"
        )}
      >
        <svg viewBox="0 0 52 52" className="h-14 w-14" aria-hidden>
          {success ? (
            <motion.path
              d="M14 27 l8 8 l16 -18"
              fill="none"
              stroke="currentColor"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ delay: 0.25, duration: 0.45, ease: "easeOut" }}
            />
          ) : (
            <motion.path
              d="M17 17 L35 35 M35 17 L17 35"
              fill="none"
              stroke="currentColor"
              strokeWidth={5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ delay: 0.25, duration: 0.45 }}
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}

/** Full-screen payment success / failure page with transaction details. */
export function ResultScreen({ txn, account, cardEarned, successTitle, onDone, onRetry }: ResultScreenProps) {
  // Allow screenshots on the payment-finished page (blocked elsewhere), like Google Pay.
  useAllowScreenshot();
  const success = txn.status === "success";

  const share = async () => {
    const text = `${success ? "Paid" : "Payment failed:"} ${formatINR(txn.amount)} to ${txn.counterpartyName}\nUPI transaction ID: ${txn.upiRef}\n${formatDateTime(txn.createdAt)}\n(${BRAND.name} UPI – no real money)`;
    try {
      if (navigator.share) await navigator.share({ title: `${BRAND.name} payment`, text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Payment details copied");
      }
    } catch {
      /* user cancelled */
    }
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-background" role="dialog" aria-modal="true" aria-label={success ? "Payment successful" : "Payment failed"}>
      <div className="safe-top flex justify-between p-1.5">
        <button type="button" onClick={onDone} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Close">
          <X className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => copy(txn.upiRef)} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Copy UPI transaction ID">
          <MoreVertical className="h-6 w-6" />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 text-center">
        <AnimatedTick success={success} />

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-14 w-full">
          <p className="flex items-start justify-center">
            <span className="mr-2 mt-2 text-[34px] leading-none">₹</span>
            <span className="text-[44px] leading-none">
              {txn.amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </p>
          <p className="mt-9 text-[15px]">{success ? (successTitle ?? "Paid to") : "Payment failed to"}</p>
          <p className="mt-0.5 text-[24px]">{txn.counterpartyName}</p>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-[15px] tracking-wide">
            <ShieldCheck className="h-4 w-4 fill-success text-background" />
            {txn.counterpartyUpi}
          </p>
          <p className="mt-2.5 text-[15px]">{formatDateTime(txn.createdAt)}</p>

          {!success && txn.failureReason && (
            <p role="alert" className="mx-auto mt-4 max-w-xs text-sm text-destructive">
              {txn.failureReason}
            </p>
          )}

          {cardEarned && (
            <Link
              href="/rewards"
              onClick={onDone}
              className="mx-auto mt-6 flex max-w-[300px] items-center gap-3 rounded-2xl bg-card p-3 text-left"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#4285F4] text-white">
                <Gift className="h-5 w-5" />
              </span>
              <span className="flex-1 text-[15px]">
                <span className="block font-medium">You earned a scratch card!</span>
                <span className="block text-[13px] text-muted-foreground">Tap to view</span>
              </span>
            </Link>
          )}

          <div className="mt-6 flex justify-center">
            <UPIBadge compact />
          </div>
        </motion.div>
      </div>

      <div className="sticky bottom-0 flex justify-center gap-2.5 bg-background px-5 pb-8 pt-3 safe-bottom">
        {success ? (
          <button type="button" onClick={share} className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-[15px] font-medium text-primary-foreground">
            <Share2 className="h-4 w-4" /> Share
          </button>
        ) : (
          onRetry && (
            <button type="button" onClick={onRetry} className="inline-flex h-9 items-center rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground">
              Try again
            </button>
          )
        )}
        <button type="button" onClick={onDone} className="inline-flex h-9 items-center gap-2 rounded-full border border-input px-4 text-[15px] font-medium text-primary">
          <Check className="h-4 w-4" /> Done
        </button>
      </div>
    </div>
  );
}
