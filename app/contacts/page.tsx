"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  AtSign,
  CreditCard,
  Lightbulb,
  MoreVertical,
  Phone,
  Smartphone,
  SmartphoneNfc,
  Tv,
  UserPlus,
  UserRoundCheck,
  X,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { useGoBack } from "@/components/layout/Screen";
import { BottomNav } from "@/components/layout/BottomNav";
import { useAppStore } from "@/store/useAppStore";
import { formatPhone } from "@/lib/format";
import { PHONE_REGEX, isVpa, nameFromVpa } from "@/lib/upi";
import { useT } from "@/lib/i18n";
import { comingSoon } from "@/lib/soon";
import type { Contact } from "@/types";

const SUGGESTED: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Mobile recharge", href: "/bills/mobile", icon: Smartphone },
  { label: "DTH / Cable TV", href: "/bills/dth", icon: Tv },
  { label: "Electricity", href: "/bills/electricity", icon: Lightbulb },
  { label: "Postpaid mobile", href: "/bills", icon: SmartphoneNfc },
  { label: "Credit cards", href: "/bills/creditcard", icon: CreditCard },
];

function ContactRow({ c }: { c: Contact }) {
  return (
    <li>
      <Link href={`/chat/${c.id}`} className="flex min-h-[56px] items-center gap-3 px-[22px] py-2 hover:bg-muted">
        <Avatar name={c.name} color={c.color} size={32} kind={c.kind} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] leading-5">{c.name}</span>
          <span className="block truncate text-[13px] leading-4 text-muted-foreground">
            {c.kind === "merchant" ? c.category ?? c.upiId : c.phone ? formatPhone(c.phone) : c.upiId}
          </span>
        </span>
        
      </Link>
    </li>
  );
}

export default function ContactsPage() {
  const t = useT();
  const router = useRouter();
  const goBack = useGoBack("/");
  const contacts = useAppStore((s) => s.contacts);
  const addOrGetContact = useAppStore((s) => s.addOrGetContact);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"people" | "businesses">(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tab") === "businesses" ? "businesses" : "people"
  );

  const query = q.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");

  const { recent, all } = useMemo(() => {
    const kind = tab === "people" ? "person" : "merchant";
    const list = contacts.filter(
      (c) =>
        c.kind === kind &&
        (!query || c.name.toLowerCase().includes(query) || c.upiId.toLowerCase().includes(query) || (digits.length >= 3 && c.phone?.includes(digits)))
    );
    const recentList = query
      ? []
      : [...list].filter((c) => c.lastPaidAt).sort((a, b) => (b.lastPaidAt ?? "").localeCompare(a.lastPaidAt ?? "")).slice(0, 4);
    return { recent: recentList, all: [...list].sort((a, b) => a.name.localeCompare(b.name)) };
  }, [contacts, tab, query, digits]);

  const asPhone = PHONE_REGEX.test(digits) && digits.length === 10 ? digits : null;
  const asVpa = isVpa(q.trim()) ? q.trim() : null;

  const payNew = () => {
    if (asVpa) {
      const c = addOrGetContact({ name: nameFromVpa(asVpa), upiId: asVpa });
      router.push(`/chat/${c.id}`);
    } else if (asPhone) {
      router.push(`/new-payee?mode=phone&phone=${asPhone}`);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center gap-1 pl-[22px] pr-1.5">
        <div className="relative flex h-11 flex-1 items-center rounded-full border border-input">
          <button type="button" onClick={goBack} className="inline-flex h-11 w-11 items-center justify-center rounded-full" aria-label="Back">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tab === "people" ? "Pay anyone on UPI" : "Search businesses"}
            aria-label={t("search")}
            className="h-full min-w-0 flex-1 bg-transparent pr-10 text-[17px] outline-none placeholder:text-muted-foreground"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button type="button" onClick={() => setTab(tab === "people" ? "businesses" : "people")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label={tab === "people" ? "Show businesses" : "Show people"}>
          <MoreVertical className="h-6 w-6" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-8">
        {(asPhone || asVpa) && (
          <button type="button" onClick={payNew} className="flex min-h-[64px] w-full items-center gap-3 px-[22px] text-left hover:bg-muted">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
              {asVpa ? <AtSign className="h-5 w-5" /> : <Phone className="h-5 w-5" />}
            </span>
            <span>
              <span className="block font-medium">Pay {asVpa ?? formatPhone(asPhone ?? "")}</span>
              <span className="block text-sm text-muted-foreground">New payee</span>
            </span>
          </button>
        )}

        {!query && tab === "people" && (
          <>
            <h2 className="px-[22px] pb-4 pt-5 text-[22px] font-normal">Suggested categories</h2>
            <ul className="grid grid-cols-5 px-2">
              {SUGGESTED.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <Link href={href} className="flex flex-col items-center gap-1.5 text-center">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-tile text-tile-foreground">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className="text-[11px] leading-3">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {recent.length > 0 && (
          <>
            <h2 className="px-[22px] pb-2 pt-8 text-[22px] font-normal">Recent</h2>
            <ul>{recent.map((c) => <ContactRow key={`r-${c.id}`} c={c} />)}</ul>
          </>
        )}

        <h2 className="px-[22px] pb-2 pt-8 text-[22px] font-normal">
          {query ? "Results" : tab === "people" ? "All people on UPI" : "All businesses"}
        </h2>
        <ul>
          {!query && tab === "people" && (
            <>
              <li>
                <Link href="/self-transfer" className="flex min-h-[56px] items-center gap-3 px-[22px] py-2 hover:bg-muted">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tile text-tile-foreground">
                    <UserRoundCheck className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[15px] leading-5">Self transfer</span>
                    <span className="block text-[13px] leading-4 text-muted-foreground">Transfer money between your accounts</span>
                  </span>
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => comingSoon("Split expense")} className="flex min-h-[56px] w-full items-center gap-3 px-[22px] py-2 text-left hover:bg-muted">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tile text-tile-foreground">
                    <UserPlus className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[15px] leading-5">Split expense</span>
                    <span className="block text-[13px] leading-4 text-muted-foreground">Share expenses with a group</span>
                  </span>
                </button>
              </li>
            </>
          )}{all.map((c) => <ContactRow key={c.id} c={c} />)}</ul>
        {all.length === 0 && !asPhone && !asVpa && (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No matches. Type a 10-digit phone number or a UPI ID (name@bank) to pay someone new.
          </p>
        )}
      </main>
      <BottomNav active="home" />
    </div>
  );
}
