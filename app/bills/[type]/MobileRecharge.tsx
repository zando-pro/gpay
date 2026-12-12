"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, MoreVertical, Smartphone, UserRound } from "lucide-react";
import { RechargeBanner } from "@/components/bills/RechargeBanner";
import { Screen } from "@/components/layout/Screen";
import { AccountPicker } from "@/components/pay/AccountPicker";
import { PaymentFlow } from "@/components/pay/PaymentFlow";
import { BottomSheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { OPERATORS, detectOperator, plansFor, type Operator, type Plan, type PlanTab } from "@/data/bills";
import { useAppStore, usePrimaryAccount, type PaymentIntent } from "@/store/useAppStore";
import { PHONE_REGEX } from "@/lib/upi";
import { formatAmount, formatINR, formatPhone } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TABS: PlanTab[] = ["Popular", "Unlimited", "Data", "Talktime"];

export function MobileRecharge() {
  const t = useT();
  const router = useRouter();
  const primary = usePrimaryAccount();
  const [number, setNumber] = useState("");
  const transactions = useAppStore((s) => s.transactions);
  const recentRecharges = useMemo(() => transactions.filter((x) => x.kind === "recharge").slice(0, 2), [transactions]);
  const [override, setOverride] = useState<Operator | null>(null);
  const [opSheet, setOpSheet] = useState(false);
  const [tab, setTab] = useState<PlanTab>("Popular");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [accountId, setAccountId] = useState(primary?.id);
  const [intent, setIntent] = useState<PaymentIntent | null>(null);

  const valid = PHONE_REGEX.test(number);
  const detected = useMemo(() => (valid ? detectOperator(number) : null), [number, valid]);
  const operator = override ?? detected?.operator ?? null;
  const plans = useMemo(() => (operator ? plansFor(operator).filter((p) => p.tab === tab) : []), [operator, tab]);

  if (plan && operator) {
    return (
      <Screen
        title="Confirm recharge"
        onBack={() => setPlan(null)}
        footer={
          <div className="space-y-3">
            <div className="flex justify-center">
              <AccountPicker value={accountId} onChange={setAccountId} />
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() =>
                accountId &&
                setIntent({
                  amount: plan.price,
                  accountId,
                  kind: "recharge",
                  category: "mobile",
                  note: `${plan.data} · ${plan.validity}`,
                  payee: { name: operator.name, upiId: `${operator.id}.prepaid@okbillpay` },
                  meta: { "Mobile number": formatPhone(number), Operator: operator.name, Circle: detected?.circle ?? "—", Validity: plan.validity },
                })
              }
            >
              Pay {formatINR(plan.price)}
            </Button>
          </div>
        }
      >
        <div className="px-5 py-6">
          <div className="rounded-3xl border bg-card p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ backgroundColor: operator.color }}>
                <Smartphone className="h-6 w-6" />
              </span>
              <div>
                <p className="font-medium">{formatPhone(number)}</p>
                <p className="text-sm text-muted-foreground">
                  {operator.name} · {detected?.circle}
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="text-2xl font-medium">{formatINR(plan.price)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Validity</dt>
                <dd className="font-medium">{plan.validity}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Data</dt>
                <dd className="font-medium">{plan.data}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Calls</dt>
                <dd className="font-medium">{plan.calls}</dd>
              </div>
            </dl>
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Mock recharge – no operator is contacted.</p>
        </div>
        {intent && (
          <PaymentFlow
            intent={intent}
            successTitle="Recharge successful for"
            onCancel={() => setIntent(null)}
            onFinished={() => router.replace("/bills")}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen
      title={t("mobileRecharge")}
      backHref="/bills"
      actions={
        <button type="button" onClick={() => setOpSheet(true)} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Choose operator">
          <MoreVertical className="h-6 w-6" />
        </button>
      }
    >
      <div className="pt-3">
        <RechargeBanner />
      </div>
      <div className="px-[22px] pt-6">
        <label htmlFor="mr-num" className="text-[17px]">
          Enter mobile number
        </label>
        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-[62px] min-w-0 flex-1 items-center gap-4 rounded border border-input px-4 focus-within:border-primary">
            <span className="flex h-[18px] w-7 shrink-0 flex-col overflow-hidden rounded-[2px]" aria-hidden>
              <span className="flex-1 bg-[#FF9933]" />
              <span className="flex flex-1 items-center justify-center bg-white">
                <span className="h-1.5 w-1.5 rounded-full border border-[#000080]" />
              </span>
              <span className="flex-1 bg-[#138808]" />
            </span>
            <span className="text-[24px]">+91</span>
            <input
              id="mr-num"
              inputMode="tel"
              value={number}
              onChange={(e) => {
                setNumber(e.target.value.replace(/\D/g, "").slice(0, 10));
                setOverride(null);
              }}
              placeholder="00000 00000"
              className="min-w-0 flex-1 bg-transparent text-[24px] tracking-wide outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Link href="/contacts" className="tap -mr-2 inline-flex items-center justify-center text-primary" aria-label="Pick from contacts">
            <UserRound className="h-6 w-6" fill="currentColor" />
          </Link>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{valid ? (detected ? `${(override ?? detected.operator).name} · ${detected.circle}` : "") : "Ensure this is a valid mobile number"}</p>
        {operator && detected && (
          <button type="button" onClick={() => setOpSheet(true)} className="mt-1 text-[14px] font-medium text-primary">
            Change operator
          </button>
        )}
      </div>

      {!(operator && valid) && (
        <>
          {recentRecharges.length > 0 && (
            <>
              <h2 className="px-[22px] pb-2 pt-7 text-[17px]">My recharges</h2>
              <ul>
                {recentRecharges.map((x) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => setNumber((x.meta?.["Mobile number"] ?? "").replace(/\D/g, "").slice(-10))}
                      className="flex min-h-[64px] w-full items-center gap-3.5 px-[22px] text-left hover:bg-muted"
                    >
                      <span className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full bg-white">
                        <Smartphone className="h-5 w-5 text-[#E40000]" />
                      </span>
                      <span>
                        <span className="block text-[17px]">{x.counterpartyName}</span>
                        <span className="block text-[13px] text-muted-foreground">{x.meta?.["Mobile number"] ?? ""}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2 className="px-[22px] pb-2 pt-7 text-[17px]">Mobile operators</h2>
          <ul>
            {OPERATORS.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOverride(o);
                    document.getElementById("mr-num")?.focus();
                  }}
                  className="flex min-h-[62px] w-full items-center gap-3.5 px-[22px] text-left hover:bg-muted"
                >
                  <span className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full text-white" style={{ backgroundColor: o.color }}>
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <span className="text-[17px]">{o.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {operator && valid && (
        <>
          <div className="no-scrollbar sticky top-0 z-10 flex gap-2 overflow-x-auto bg-background px-5 pb-2" role="tablist">
            {TABS.map((x) => (
              <button
                key={x}
                type="button"
                role="tab"
                aria-selected={tab === x}
                onClick={() => setTab(x)}
                className={cn("h-10 shrink-0 rounded-full border px-4 text-sm font-medium", tab === x ? "border-primary bg-primary-soft text-primary" : "text-muted-foreground")}
              >
                {x}
              </button>
            ))}
          </div>
          <ul className="space-y-3 px-4 pb-10 pt-2">
            {plans.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setPlan(p)} className="w-full rounded-3xl border bg-card p-4 text-left hover:bg-muted">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-semibold">{formatAmount(p.price)}</span>
                    {p.tag && <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">{p.tag}</span>}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                    <span>
                      <span className="block text-xs text-muted-foreground">Validity</span>
                      {p.validity}
                    </span>
                    <span>
                      <span className="block text-xs text-muted-foreground">Data</span>
                      {p.data}
                    </span>
                    <span>
                      <span className="block text-xs text-muted-foreground">Calls</span>
                      {p.calls}
                    </span>
                  </div>
                  {p.sms && <p className="mt-2 text-xs text-muted-foreground">SMS: {p.sms}</p>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <BottomSheet open={opSheet} onOpenChange={setOpSheet} title="Select operator">
        <ul className="space-y-1">
          {OPERATORS.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => {
                  setOverride(o);
                  setOpSheet(false);
                }}
                className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl px-3 hover:bg-muted"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ backgroundColor: o.color }}>
                  <Smartphone className="h-5 w-5" />
                </span>
                <span className="flex-1 text-left">{o.name}</span>
                {operator?.id === o.id && <Check className="h-5 w-5 text-primary" />}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </Screen>
  );
}
