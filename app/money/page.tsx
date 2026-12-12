"use client";

import Link from "next/link";
import { ChevronRight, CreditCard, Gauge, HandCoins, MoreVertical } from "lucide-react";
import { NightLakeArt } from "@/components/brand/KitArt";
import { BankLogo } from "@/components/common/BankLogo";
import { BottomNav } from "@/components/layout/BottomNav";
import { TxnRow } from "@/components/history/TxnRow";
import { getBank } from "@/data/banks";
import { useAppStore } from "@/store/useAppStore";
import { comingSoon } from "@/lib/soon";
import { useT } from "@/lib/i18n";

function CreditCardTile({
  icon: Icon,
  iconClass,
  title,
  body,
  badge,
  feature,
}: {
  icon: typeof CreditCard;
  iconClass: string;
  title: string;
  body: string;
  badge?: string;
  feature: string;
}) {
  return (
    <button type="button" onClick={() => comingSoon(feature)} className="flex min-h-[152px] flex-col rounded-2xl bg-card p-3 text-left">
      <span className="flex w-full items-start justify-between">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted">
          <Icon className={`h-4 w-4 ${iconClass}`} />
        </span>
        {badge && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[12px] font-medium text-[#0f5324] dark:text-[#C1EFCE]">{badge}</span>}
      </span>
      <span className="mt-3 text-[15px] font-medium">{title}</span>
      <span className="mt-1 text-[15px] leading-5 text-muted-foreground">{body}</span>
      <span className="mt-auto pt-3 text-[15px] font-medium text-primary">Apply</span>
    </button>
  );
}

export default function MoneyPage() {
  const t = useT();
  const accounts = useAppStore((s) => s.accounts);
  const transactions = useAppStore((s) => s.transactions);
  const contacts = useAppStore((s) => s.contacts);
  const recent = transactions.slice(0, 5);

  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto pb-6">
        <div className="relative h-[150px] overflow-hidden">
          <NightLakeArt />
          <button
            type="button"
            onClick={() => comingSoon("More options")}
            style={{ top: "calc(env(safe-area-inset-top) + 0.25rem)" }}
            className="tap absolute right-1 inline-flex items-center justify-center rounded-full text-white"
            aria-label="More options"
          >
            <MoreVertical className="h-6 w-6" />
          </button>
          <h1 className="absolute bottom-5 left-[22px] text-[30px] font-normal text-white">{t("money")}</h1>
        </div>

        <ul className="pt-2">
          {accounts.map((a) => {
            const bank = getBank(a.bankId);
            return (
              <li key={a.id}>
                <Link href={`/balance?account=${a.id}`} className="flex min-h-[62px] items-center gap-3.5 px-[22px] py-2 hover:bg-muted">
                  <BankLogo bankId={a.bankId} size={36} className="rounded-full" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px]">
                      {bank.name} ••••{a.accountNumber.slice(-4)}
                    </span>
                    <span className="block text-[12px] text-muted-foreground">{a.type} account</span>
                  </span>
                  <span className="self-start pt-1 text-[13px] font-medium text-primary">Check balance</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button type="button" onClick={() => comingSoon("Credit score report")} className="flex min-h-[62px] w-full items-center gap-3.5 px-[22px] py-2 text-left hover:bg-muted">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1D1E20]">
                <Gauge className="h-5 w-5 text-[#F5BC48]" />
              </span>
              <span className="flex-1">
                <span className="block text-[17px]">Credit score</span>
                <span className="block text-[12px] text-muted-foreground">Tap for full report</span>
              </span>
              <span className="text-right">
                <span className="block text-[17px]">791</span>
                <span className="block text-[12px] text-muted-foreground">Excellent</span>
              </span>
            </button>
          </li>
        </ul>

        <h2 className="px-[22px] pb-5 pt-7 text-[22px] font-normal">Credits for you</h2>
        <div className="grid grid-cols-2 gap-2 px-[22px]">
          <CreditCardTile icon={HandCoins} iconClass="text-[#F5BC48]" title="Personal loan" body="Up to 10 lakh, instant approval" feature="Personal loan" />
          <CreditCardTile icon={CreditCard} iconClass="text-[#F06292]" title="Credit card" body="Save up to ₹12,000 yearly" badge="₹0 joining fee" feature="Credit card" />
        </div>

        <div className="flex items-center justify-between px-[22px] pb-2 pt-8">
          <h2 className="text-[22px] font-normal">Transaction history</h2>
          <Link href="/history" className="-mr-1 inline-flex min-h-[32px] items-center gap-1.5 px-1 text-[15px] font-medium tracking-wide text-primary">
            {t("seeAll")} <ChevronRight className="h-[18px] w-[18px]" />
          </Link>
        </div>
        <ul>
          {recent.map((tx) => (
            <TxnRow key={tx.id} txn={tx} contact={contacts.find((c) => c.id === tx.contactId)} />
          ))}
        </ul>
      </main>
      <BottomNav />
    </div>
  );
}
