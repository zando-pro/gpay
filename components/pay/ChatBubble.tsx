"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Clock, XCircle } from "lucide-react";
import type { Contact, MoneyRequest, Transaction } from "@/types";
import { Button } from "@/components/ui/button";
import { formatAmount, formatShortDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function TxnBubble({ txn }: { txn: Transaction }) {
  const mine = txn.direction === "sent";
  const failed = txn.status === "failed";
  const first = txn.counterpartyName.split(" ")[0];
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <Link href={`/receipt/${txn.id}`} className="w-[232px] rounded-2xl bg-[#e9eef6] px-4 pb-3.5 pt-4 transition-colors hover:brightness-110 dark:bg-[#303030]">
        <p className="text-[15px] font-medium tracking-wide">{txn.kind === "self" ? "Payment to own account" : mine ? `Payment to ${first}` : "Payment to you"}</p>
        <p className={cn("mt-2 text-[32px] leading-none", failed && "text-muted-foreground line-through")}>{formatAmount(txn.amount)}</p>
        {txn.note && <p className="mt-2 text-[14px] text-muted-foreground">{txn.note}</p>}
        <p className="mt-4 flex items-center gap-2 text-[13px]">
          {failed ? <XCircle className="h-4 w-4 fill-destructive text-background" /> : <CheckCircle2 className="h-4 w-4 fill-success text-background" />}
          <span className="flex-1">
            {failed ? "Failed" : txn.kind === "self" ? "Transferred" : "Paid"} • {formatShortDate(txn.createdAt)}
          </span>
          <ChevronRight className="h-4 w-4" />
        </p>
      </Link>
    </div>
  );
}

export function RequestBubble({
  req,
  contact,
  onDecline,
  onCancel,
}: {
  req: MoneyRequest;
  contact: Contact;
  onDecline: () => void;
  onCancel: () => void;
}) {
  const mine = req.direction === "outgoing";
  const statusLabel: Record<MoneyRequest["status"], string> = {
    pending: mine ? "Waiting for payment" : "Pending",
    paid: "Paid",
    declined: "Declined",
    cancelled: "Cancelled",
  };
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "w-[232px] rounded-2xl p-4",
          req.status === "pending" ? "bg-primary-soft" : "bg-[#e9eef6] dark:bg-[#303030]"
        )}
      >
        <p className="text-xs text-muted-foreground">{mine ? `You requested from ${contact.name.split(" ")[0]}` : `${contact.name.split(" ")[0]} requested`}</p>
        <p className="mt-1 text-[30px] font-medium leading-none">{formatAmount(req.amount)}</p>
        {req.note && <p className="mt-2 text-sm">{req.note}</p>}
        <p className="mt-3 flex items-center gap-1.5 text-xs">
          {req.status === "pending" ? (
            <Clock className="h-4 w-4 text-warning" />
          ) : req.status === "paid" ? (
            <CheckCircle2 className="h-4 w-4 text-success" />
          ) : (
            <XCircle className="h-4 w-4 text-muted-foreground" />
          )}
          <span>{statusLabel[req.status]}</span>
          <span className="text-muted-foreground">· {formatTime(req.createdAt)}</span>
        </p>
        {req.status === "pending" && !mine && (
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" className="flex-1 bg-card" onClick={onDecline}>
              Decline
            </Button>
            <Button asChild size="sm" className="flex-1">
              <Link href={`/pay/${contact.id}?am=${req.amount}&tn=${encodeURIComponent(req.note ?? "")}&req=${req.id}`}>Pay</Link>
            </Button>
          </div>
        )}
        {req.status === "pending" && mine && (
          <Button variant="ghost" size="sm" className="mt-2 w-full text-destructive" onClick={onCancel}>
            Cancel request
          </Button>
        )}
      </div>
    </div>
  );
}
