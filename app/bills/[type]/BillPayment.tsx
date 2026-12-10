"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { BILL_COLORS, BILL_ICONS } from "@/components/common/BillIcon";
import { AccountPicker } from "@/components/pay/AccountPicker";
import { PaymentFlow } from "@/components/pay/PaymentFlow";
import { BottomSheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { BILLERS, mockBillAmount, type BillerConfig } from "@/data/bills";
import { useAppStore, usePrimaryAccount, type PaymentIntent } from "@/store/useAppStore";
import { formatDate, formatINR, sanitizeAmountInput } from "@/lib/format";
import { useT, type TKey } from "@/lib/i18n";
import { cn, sleep } from "@/lib/utils";

const TITLE: Record<BillerConfig["type"], TKey> = {
  electricity: "electricity",
  dth: "dth",
  fastag: "fastag",
  creditcard: "creditCard",
};

interface FetchedBill {
  customer: string;
  amount: number;
  minDue?: number;
  dueDate?: string;
  extra: Record<string, string>;
}

export function BillPayment({ type }: { type: BillerConfig["type"] }) {
  const t = useT();
  const router = useRouter();
  const cfg = BILLERS[type];
  const user = useAppStore((s) => s.user);
  const primary = usePrimaryAccount();
  const Icon = BILL_ICONS[type];

  const [biller, setBiller] = useState(cfg.billers[0]);
  const [sheet, setSheet] = useState(false);
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);
  const [bill, setBill] = useState<FetchedBill | null>(null);
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState(primary?.id);
  const [intent, setIntent] = useState<PaymentIntent | null>(null);

  const refValid = cfg.pattern.test(ref);

  const fetchBill = async () => {
    setBusy(true);
    await sleep(1000);
    setBusy(false);
    const now = Date.now();
    const due = new Date(now + 9 * 86_400_000).toISOString();
    const customer = user?.name ?? "Customer";
    let fetched: FetchedBill;
    if (type === "electricity") {
      const amt = mockBillAmount(ref, 420, 3200);
      fetched = { customer, amount: amt, dueDate: due, extra: { "Units consumed": `${Math.round(amt / 6.5)} kWh`, "Bill period": "Last 2 months" } };
    } else if (type === "dth") {
      const amt = Math.round(mockBillAmount(ref, 250, 650));
      fetched = { customer, amount: amt, extra: { "Monthly pack": `₹${amt}`, "Current balance": formatINR(mockBillAmount(ref + "b", 0, 120)) } };
    } else if (type === "fastag") {
      fetched = { customer, amount: 500, extra: { "FASTag balance": formatINR(mockBillAmount(ref, 20, 400)), Vehicle: ref } };
    } else {
      const total = mockBillAmount(ref, 2500, 48000);
      fetched = { customer, amount: total, minDue: Math.round(total * 0.05 * 100) / 100, dueDate: due, extra: { Card: `XXXX XXXX XXXX ${ref}` } };
    }
    setBill(fetched);
    setAmount(String(fetched.amount));
  };

  const value = Number(amount || "0");

  if (bill) {
    return (
      <Screen
        title="Confirm payment"
        onBack={() => setBill(null)}
        footer={
          <div className="space-y-3">
            <div className="flex justify-center">
              <AccountPicker value={accountId} onChange={setAccountId} />
            </div>
            <Button
              size="lg"
              className="w-full"
              disabled={value < 1}
              onClick={() =>
                accountId &&
                setIntent({
                  amount: value,
                  accountId,
                  kind: "bill",
                  category: type,
                  note: `${t(TITLE[type])} bill`,
                  payee: { name: biller, upiId: `${biller.toLowerCase().replace(/[^a-z0-9]+/g, "")}@zobillpay` },
                  meta: { [cfg.fieldLabel]: ref, ...bill.extra },
                })
              }
            >
              Pay {formatINR(value || 0)}
            </Button>
          </div>
        }
      >
        <div className="space-y-5 px-5 py-6">
          <div className="rounded-3xl border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className={cn("inline-flex h-12 w-12 items-center justify-center rounded-full", BILL_COLORS[type])}>
                <Icon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{biller}</p>
                <p className="text-sm text-muted-foreground">
                  {cfg.fieldLabel}: {ref}
                </p>
              </div>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Customer name</dt>
                <dd className="font-medium">{bill.customer}</dd>
              </div>
              {bill.dueDate && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Due date</dt>
                  <dd className="font-medium">{formatDate(bill.dueDate)}</dd>
                </div>
              )}
              {Object.entries(bill.extra).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t pt-3">
                <dt className="font-medium">{type === "creditcard" ? "Total due" : type === "fastag" ? "Suggested recharge" : "Bill amount"}</dt>
                <dd className="text-lg font-semibold">{formatINR(bill.amount)}</dd>
              </div>
            </dl>
          </div>

          {type === "creditcard" && bill.minDue !== undefined && (
            <div className="grid grid-cols-2 gap-2">
              {[
                ["Total due", bill.amount],
                ["Minimum due", bill.minDue],
              ].map(([label, v]) => (
                <button
                  key={String(label)}
                  type="button"
                  onClick={() => setAmount(String(v))}
                  className={cn("rounded-2xl border p-3 text-left", Number(amount) === v ? "border-primary bg-primary-soft" : "hover:bg-muted")}
                >
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <span className="font-medium">{formatINR(Number(v))}</span>
                </button>
              ))}
            </div>
          )}

          {cfg.flexibleAmount && (
            <Field label="Amount to pay" htmlFor="bill-amt">
              <Input id="bill-amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(sanitizeAmountInput(e.target.value))} className="text-lg" />
            </Field>
          )}
          <p className="text-center text-xs text-muted-foreground">Mock bill – no biller is contacted.</p>
        </div>
        {intent && (
          <PaymentFlow
            intent={intent}
            successTitle="Bill paid to"
            onCancel={() => setIntent(null)}
            onFinished={() => router.replace("/bills")}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen title={t(TITLE[type])} backHref="/bills">
      <form
        className="space-y-5 px-5 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (refValid) void fetchBill();
        }}
      >
        <div>
          <p className="mb-1.5 text-sm font-medium">Biller</p>
          <button type="button" onClick={() => setSheet(true)} className="flex h-12 w-full items-center justify-between rounded-xl border px-4 text-left">
            <span className="truncate">{biller}</span>
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
        <Field label={cfg.fieldLabel} htmlFor="bill-ref" hint={cfg.hint} error={ref && !refValid && ref.length >= 4 ? `Check the ${cfg.fieldLabel.toLowerCase()}` : null}>
          <Input
            id="bill-ref"
            inputMode={cfg.inputMode}
            autoCapitalize={cfg.inputMode === "text" ? "characters" : undefined}
            value={ref}
            onChange={(e) => setRef(cfg.inputMode === "numeric" ? e.target.value.replace(/\D/g, "").slice(0, 12) : e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11))}
            placeholder={cfg.placeholder}
          />
        </Field>
        <Button type="submit" className="w-full" disabled={!refValid || busy}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : type === "fastag" || type === "dth" ? "Fetch details" : "Fetch bill"}
        </Button>
      </form>

      <BottomSheet open={sheet} onOpenChange={setSheet} title="Select biller">
        <ul className="space-y-1">
          {cfg.billers.map((b) => (
            <li key={b}>
              <button
                type="button"
                onClick={() => {
                  setBiller(b);
                  setSheet(false);
                }}
                className="flex min-h-[52px] w-full items-center justify-between rounded-2xl px-3 text-left hover:bg-muted"
              >
                {b}
                {b === biller && <Check className="h-5 w-5 text-primary" />}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </Screen>
  );
}
