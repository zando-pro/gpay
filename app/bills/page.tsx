"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowLeft,
  BellRing,
  Car,
  ChevronRight,
  CreditCard,
  Flame,
  House,
  Lightbulb,
  MoreVertical,
  Router,
  Search,
  Smartphone,
  SmartphoneNfc,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { RechargeBanner } from "@/components/bills/RechargeBanner";
import { TxnIcon } from "@/components/history/TxnRow";
import { BottomNav } from "@/components/layout/BottomNav";
import { useGoBack } from "@/components/layout/Screen";
import { OPERATORS } from "@/data/bills";
import { useAppStore } from "@/store/useAppStore";
import { comingSoon } from "@/lib/soon";

const CATEGORIES: { label: string; href?: string; icon: LucideIcon }[] = [
  { label: "Mobile recharge", href: "/bills/mobile", icon: Smartphone },
  { label: "Electricity", href: "/bills/electricity", icon: Lightbulb },
  { label: "DTH / Cable TV", href: "/bills/dth", icon: Tv },
  { label: "FASTag recharge", href: "/bills/fastag", icon: Car },
  { label: "Rent", href: "/bills/rent", icon: House },
  { label: "Credit cards", href: "/bills/creditcard", icon: CreditCard },
  { label: "Gas cylinder booking", icon: Flame },
  { label: "Broadband / Landline", icon: Router },
  { label: "Postpaid mobile", icon: SmartphoneNfc },
];

export default function BillsPage() {
  const goBack = useGoBack("/");
  const transactions = useAppStore((s) => s.transactions);
  const checklist = useMemo(() => {
    const seen = new Set<string>();
    return transactions
      .filter((x) => x.kind === "bill" || x.kind === "recharge")
      .filter((x) => (seen.has(x.counterpartyName) ? false : (seen.add(x.counterpartyName), true)))
      .slice(0, 3);
  }, [transactions]);

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center gap-1 px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => comingSoon("Biller search")}
          className="flex h-11 flex-1 items-center gap-3 rounded-full border border-input px-3.5 text-left text-[17px] text-muted-foreground"
        >
          <Search className="h-6 w-6 text-foreground" /> Search by nickname
        </button>
        <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="More options">
          <MoreVertical className="h-6 w-6" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-8">
        <div className="pt-4">
          <RechargeBanner />
          <div className="mt-2.5 flex justify-center gap-1" aria-hidden>
            <span className="h-1 w-3 rounded-full bg-primary" />
            <span className="h-1 w-1 rounded-full bg-muted-foreground/60" />
          </div>
        </div>

        <div className="flex items-center justify-between px-[22px] pb-3 pt-8">
          <h2 className="text-[22px] font-normal">Your checklist ({checklist.length})</h2>
          <Link href="/bills/mobile" className="text-[15px] font-medium text-primary">
            Add new
          </Link>
        </div>
        <ul>
          {checklist.map((x) => (
            <li key={x.id}>
              <Link href={x.category ? `/bills/${x.category}` : "/bills/mobile"} className="flex items-start gap-3.5 px-[22px] py-3 hover:bg-muted">
                <TxnIcon txn={x} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px]">{x.counterpartyName}</span>
                  <span className="block text-[15px] text-muted-foreground">{x.kind === "recharge" ? "Mobile recharge" : "Bill payment"}</span>
                  <span className="block truncate text-[15px] text-muted-foreground">{Object.values(x.meta ?? {})[0] ?? x.counterpartyUpi}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="px-[22px] pt-3">
          <Link href="/history" className="flex h-10 items-center justify-center rounded-full border border-input text-[15px] font-medium text-primary">
            View all
          </Link>
        </div>

        <div className="mx-[22px] mt-5 flex gap-4 rounded-xl bg-card p-4">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D1E20]">
            <BellRing className="h-5 w-5 text-[#F5BC48]" />
          </span>
          <div className="flex-1">
            <p className="text-[15px] font-medium">Get bills automatically from SMS</p>
            <p className="mt-1 text-[15px] leading-5 text-muted-foreground">Get timely reminders and never miss a payment</p>
            <button type="button" onClick={() => comingSoon("SMS bill reminders")} className="mt-4 text-[15px] font-medium text-primary">
              Try now
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-[22px] pb-5 pt-8">
          <h2 className="text-[22px] font-normal">Payment categories</h2>
          <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-primary">
            View all <ChevronRight className="h-[18px] w-[18px]" />
          </span>
        </div>
        <ul className="grid grid-cols-3 gap-2 px-[22px]">
          {CATEGORIES.map(({ label, href, icon: Icon }) => {
            const cls = "flex h-[92px] w-full flex-col items-center justify-center gap-2 rounded-lg bg-muted px-2 text-center hover:bg-secondary/80";
            const inner = (
              <>
                <Icon className="h-5 w-5 text-primary" strokeWidth={1.8} />
                <span className="text-[15px] leading-[18px]">{label}</span>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <Link href={href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <button type="button" onClick={() => comingSoon(label)} className={cls}>
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <h2 className="px-[22px] pb-5 pt-8 text-[22px] font-normal">Suggestions for you</h2>
        <ul className="grid grid-cols-4 px-[6px]">
          {OPERATORS.map((o) => (
            <li key={o.id}>
              <Link href="/bills/mobile" className="flex flex-col items-center gap-2.5 text-center">
                <span className="inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ backgroundColor: o.color }}>
                    <Smartphone className="h-5 w-5" />
                  </span>
                </span>
                <span className="text-[15px] font-medium">{o.name.replace(" Prepaid", "")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <BottomNav active="home" />
    </div>
  );
}
