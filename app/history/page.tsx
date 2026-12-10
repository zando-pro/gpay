"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, ChevronDown, MoreVertical, ReceiptText, X } from "lucide-react";
import { useGoBack } from "@/components/layout/Screen";
import { TxnRow } from "@/components/history/TxnRow";
import { ListSkeleton } from "@/components/home/HomeSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { BottomSheet } from "@/components/ui/sheet";
import { useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatAmount, monthKey } from "@/lib/format";
import { comingSoon } from "@/lib/soon";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types";

type Option = { id: string; label: string };

const STATUS: Option[] = [
  { id: "all", label: "All" },
  { id: "success", label: "Successful" },
  { id: "failed", label: "Failed" },
  { id: "sent", label: "Sent" },
  { id: "received", label: "Received" },
];
const DATES: Option[] = [
  { id: "all", label: "All time" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 90 days" },
];
const AMOUNTS: Option[] = [
  { id: "all", label: "Any amount" },
  { id: "lt500", label: "Below ₹500" },
  { id: "500to5000", label: "₹500 – ₹5,000" },
  { id: "gt5000", label: "Above ₹5,000" },
];

type SheetKind = "account" | "status" | "date" | "amount" | null;

function FilterChip({ label, active, filled, onClick }: { label: string; active?: boolean; filled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-10 max-w-[170px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[15px]",
        filled ? "border-transparent bg-tile text-tile-foreground" : active ? "border-primary bg-primary-soft text-primary" : "text-foreground"
      )}
    >
      <span className="truncate">{label}</span>
      <ChevronDown className="h-4 w-4 shrink-0" />
    </button>
  );
}

export default function HistoryPage() {
  const goBack = useGoBack("/");
  const transactions = useAppStore((s) => s.transactions);
  const contacts = useAppStore((s) => s.contacts);
  const accounts = useAppStore((s) => s.accounts);
  const [q, setQ] = useState("");
  const [account, setAccount] = useState("all");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState("all");
  const [amount, setAmount] = useState("all");
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(id);
  }, []);

  const accountOptions: Option[] = useMemo(
    () => [
      { id: "all", label: "All accounts" },
      ...accounts.map((a) => ({ id: a.id, label: `${getBank(a.bankId).name} ${a.accountNumber.slice(-4)}` })),
    ],
    [accounts]
  );

  const groups = useMemo(() => {
    const query = q.trim().toLowerCase();
    const now = Date.now();
    const list = transactions.filter((tx) => {
      if (account !== "all" && tx.accountId !== account && tx.toAccountId !== account) return false;
      if (status === "success" && tx.status !== "success") return false;
      if (status === "failed" && tx.status !== "failed") return false;
      if (status === "sent" && tx.direction !== "sent") return false;
      if (status === "received" && tx.direction !== "received") return false;
      if (date !== "all" && now - new Date(tx.createdAt).getTime() > Number(date) * 86_400_000) return false;
      if (amount === "lt500" && tx.amount >= 500) return false;
      if (amount === "500to5000" && (tx.amount < 500 || tx.amount > 5000)) return false;
      if (amount === "gt5000" && tx.amount <= 5000) return false;
      if (!query) return true;
      return (
        tx.counterpartyName.toLowerCase().includes(query) ||
        tx.counterpartyUpi.toLowerCase().includes(query) ||
        (tx.note ?? "").toLowerCase().includes(query) ||
        tx.upiRef.includes(query) ||
        String(tx.amount).includes(query)
      );
    });
    const map = new Map<string, { year: number; month: string; items: Transaction[]; sent: number; received: number }>();
    for (const tx of [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
      const k = monthKey(tx.createdAt);
      const d = new Date(tx.createdAt);
      if (!map.has(k)) map.set(k, { year: d.getFullYear(), month: d.toLocaleDateString("en-IN", { month: "long" }), items: [], sent: 0, received: 0 });
      const g = map.get(k)!;
      g.items.push(tx);
      if (tx.status === "success" && tx.kind !== "self") {
        if (tx.direction === "sent") g.sent += tx.amount;
        else g.received += tx.amount;
      }
    }
    return [...map.entries()].map(([key, g]) => ({ key, ...g }));
  }, [transactions, q, account, status, date, amount]);

  const label = (opts: Option[], id: string, fallback: string) => (id === "all" ? fallback : opts.find((o) => o.id === id)?.label ?? fallback);
  const sheetConfig: Record<Exclude<SheetKind, null>, { title: string; options: Option[]; value: string; set: (v: string) => void }> = {
    account: { title: "Bank account", options: accountOptions, value: account, set: setAccount },
    status: { title: "Status", options: STATUS, value: status, set: setStatus },
    date: { title: "Date", options: DATES, value: date, set: setDate },
    amount: { title: "Amount", options: AMOUNTS, value: amount, set: setAmount },
  };
  const current = sheet ? sheetConfig[sheet] : null;

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="shrink-0 space-y-4 px-4 pb-4 pt-3">
        <div className="flex h-14 items-center gap-1 rounded-full border px-1.5">
          <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full" aria-label="Back">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search transactions"
            aria-label="Search transactions"
            className="h-full min-w-0 flex-1 bg-transparent px-1 text-[17px] outline-none placeholder:text-muted-foreground"
          />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="tap inline-flex items-center justify-center rounded-full text-muted-foreground">
              <X className="h-5 w-5" />
            </button>
          ) : null}
          <button type="button" onClick={() => comingSoon("Statements")} className="tap inline-flex items-center justify-center rounded-full" aria-label="More options">
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <FilterChip label={label(accountOptions, account, "All accounts")} filled onClick={() => setSheet("account")} />
          <FilterChip label={label(STATUS, status, "Status")} active={status !== "all"} onClick={() => setSheet("status")} />
          <FilterChip label={label(DATES, date, "Date")} active={date !== "all"} onClick={() => setSheet("date")} />
          <FilterChip label={label(AMOUNTS, amount, "Amount")} active={amount !== "all"} onClick={() => setSheet("amount")} />
        </div>
      </div>

      <main className="flex-1 overflow-y-auto overscroll-contain">
        {loading ? (
          <ListSkeleton rows={8} />
        ) : groups.length === 0 ? (
          <EmptyState icon={ReceiptText} title="No transactions found" body={q ? "Try a different name, note or amount." : "Try changing the filters."} />
        ) : (
          <div className="pb-10">
            {groups.map((g) => {
              const net = g.received - g.sent;
              return (
                <section key={g.key} aria-label={`${g.month} ${g.year}`}>
                  <div className="flex items-end justify-between bg-surface px-5 pb-4 pt-5">
                    <div>
                      <p className="text-sm text-muted-foreground">{g.year}</p>
                      <h2 className="text-[24px] font-normal leading-tight">{g.month}</h2>
                    </div>
                    <p className={cn("text-[24px]", net > 0 && "text-success")} title={`Sent ${formatAmount(g.sent)} · Received ${formatAmount(g.received)}`}>
                      {net > 0 ? `+ ${formatAmount(net)}` : formatAmount(-net)}
                    </p>
                  </div>
                  <ul>
                    {g.items.map((tx) => (
                      <TxnRow key={tx.id} txn={tx} contact={contacts.find((c) => c.id === tx.contactId)} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <BottomSheet open={!!current} onOpenChange={(o) => !o && setSheet(null)} title={current?.title ?? ""}>
        {current && (
          <ul className="space-y-1" role="radiogroup" aria-label={current.title}>
            {current.options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={current.value === o.id}
                  onClick={() => {
                    current.set(o.id);
                    setSheet(null);
                  }}
                  className={cn("flex min-h-[52px] w-full items-center justify-between rounded-2xl px-3 text-left hover:bg-muted", current.value === o.id && "bg-primary-soft")}
                >
                  {o.label}
                  {current.value === o.id && <Check className="h-5 w-5 text-primary" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </BottomSheet>
    </div>
  );
}
