import Link from "next/link";
import { ArrowLeftRight, Gift, XCircle } from "lucide-react";
import type { Contact, Transaction } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { BILL_COLORS, BILL_ICONS } from "@/components/common/BillIcon";
import { isBillType } from "@/data/bills";
import { formatAmount } from "@/lib/format";
import { cn, colorFor } from "@/lib/utils";

export function TxnIcon({ txn, contact, size = 44 }: { txn: Transaction; contact?: Contact; size?: number }) {
  if (txn.kind === "cashback")
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-success-soft text-success" style={{ width: size, height: size }}>
        <Gift className="h-5 w-5" />
      </span>
    );
  if (txn.kind === "self")
    return (
      <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary" style={{ width: size, height: size }}>
        <ArrowLeftRight className="h-5 w-5" />
      </span>
    );
  if ((txn.kind === "bill" || txn.kind === "recharge") && txn.category && isBillType(txn.category)) {
    const Icon = BILL_ICONS[txn.category];
    return (
      <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full", BILL_COLORS[txn.category])} style={{ width: size, height: size }}>
        <Icon className="h-5 w-5" />
      </span>
    );
  }
  return <Avatar name={txn.counterpartyName} color={contact?.color ?? colorFor(txn.counterpartyName)} size={size} />;
}

/** "9 December" (with the year when it isn't this year). */
function rowDate(iso: string) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-IN", sameYear ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
}

export function TxnRow({ txn, contact }: { txn: Transaction; contact?: Contact }) {
  const failed = txn.status === "failed";
  const received = txn.direction === "received";
  return (
    <li>
      <Link href={`/receipt/${txn.id}`} className="flex min-h-[62px] items-center gap-3.5 px-[22px] py-2 hover:bg-muted">
        <TxnIcon txn={txn} contact={contact} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px]">{txn.counterpartyName}</span>
          <span className="block truncate text-[12px] text-muted-foreground">{rowDate(txn.createdAt)}</span>
        </span>
        <span className="flex flex-col items-end">
          <span className={cn("text-[17px]", received && !failed && "text-success", failed && "text-muted-foreground")}>
            {received && !failed ? "+ " : ""}
            {formatAmount(txn.amount)}
          </span>
          {failed && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-[12px] text-destructive">
              <XCircle className="h-3.5 w-3.5 fill-destructive text-background" /> Failed
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
