"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Home } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { AccountPicker } from "@/components/pay/AccountPicker";
import { PaymentFlow } from "@/components/pay/PaymentFlow";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAppStore, usePrimaryAccount, type PaymentIntent } from "@/store/useAppStore";
import { formatINR, sanitizeAmountInput } from "@/lib/format";
import { isVpa } from "@/lib/upi";
import { useT } from "@/lib/i18n";

const MONTHS = Array.from({ length: 3 }).map((_, i) => {
  const d = new Date();
  d.setMonth(d.getMonth() + i - 1);
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
});

export function RentPayment() {
  const t = useT();
  const router = useRouter();
  const primary = usePrimaryAccount();
  const addOrGetContact = useAppStore((s) => s.addOrGetContact);
  const [landlord, setLandlord] = useState("");
  const [vpa, setVpa] = useState("");
  const [month, setMonth] = useState(MONTHS[1]);
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [accountId, setAccountId] = useState(primary?.id);
  const [intent, setIntent] = useState<PaymentIntent | null>(null);

  const value = Number(amount || "0");
  const valid = landlord.trim().length >= 2 && isVpa(vpa) && value >= 1;

  if (confirming) {
    return (
      <Screen
        title="Confirm rent payment"
        onBack={() => setConfirming(false)}
        footer={
          <div className="space-y-3">
            <div className="flex justify-center">
              <AccountPicker value={accountId} onChange={setAccountId} />
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (!accountId) return;
                const c = addOrGetContact({ name: landlord, upiId: vpa });
                setIntent({
                  amount: value,
                  accountId,
                  kind: "bill",
                  category: "rent",
                  note: `Rent for ${month}`,
                  payee: { contactId: c.id, name: landlord, upiId: vpa },
                  meta: { "Rent month": month, ...(address ? { Property: address } : {}), "Convenience fee": "₹0" },
                });
              }}
            >
              Pay {formatINR(value)}
            </Button>
          </div>
        }
      >
        <div className="px-5 py-6">
          <div className="rounded-3xl border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E4F7FB] text-[#007B83] dark:bg-[#1c3236] dark:text-[#78D9EC]">
                <Home className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">{landlord}</p>
                <p className="text-sm text-muted-foreground">{vpa}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Rent month</dt>
                <dd className="font-medium">{month}</dd>
              </div>
              {address && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Property</dt>
                  <dd className="text-right font-medium">{address}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Convenience fee</dt>
                <dd className="font-medium text-success">₹0</dd>
              </div>
              <div className="flex justify-between border-t pt-3">
                <dt className="font-medium">Total</dt>
                <dd className="text-lg font-semibold">{formatINR(value)}</dd>
              </div>
            </dl>
          </div>
        </div>
        {intent && (
          <PaymentFlow
            intent={intent}
            successTitle="Rent paid to"
            onCancel={() => setIntent(null)}
            onFinished={() => router.replace("/bills")}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen title={t("rent")} backHref="/bills">
      <form
        className="space-y-5 px-5 py-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) setConfirming(true);
        }}
      >
        <Field label="Landlord name" htmlFor="rent-name">
          <Input id="rent-name" value={landlord} onChange={(e) => setLandlord(e.target.value.slice(0, 40))} placeholder="e.g. Suresh Kumar" />
        </Field>
        <Field label="Landlord UPI ID" htmlFor="rent-vpa" hint="name@bank" error={vpa && !isVpa(vpa) ? "Enter a valid UPI ID" : null}>
          <Input id="rent-vpa" autoCapitalize="none" value={vpa} onChange={(e) => setVpa(e.target.value.trim())} placeholder="landlord@bank" />
        </Field>
        <Field label="Property address (optional)" htmlFor="rent-addr">
          <Input id="rent-addr" value={address} onChange={(e) => setAddress(e.target.value.slice(0, 60))} placeholder="Flat 4B, Green Residency" />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium">Rent month</p>
          <div className="flex flex-wrap gap-2">
            {MONTHS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={month === m}
                onClick={() => setMonth(m)}
                className={`h-10 rounded-full border px-4 text-sm ${month === m ? "border-primary bg-primary-soft text-primary" : "hover:bg-muted"}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <Field label="Rent amount" htmlFor="rent-amt">
          <Input id="rent-amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(sanitizeAmountInput(e.target.value))} placeholder="₹ 0" className="text-lg" />
        </Field>
        <Button type="submit" className="w-full" disabled={!valid}>
          {t("continue")}
        </Button>
      </form>
    </Screen>
  );
}
