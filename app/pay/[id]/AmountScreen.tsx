"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, ChevronDown, CircleAlert, Fingerprint, MoreVertical, ShieldCheck, UserX, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { Screen, useGoBack } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { getBank } from "@/data/banks";
import { PaymentFlow } from "@/components/pay/PaymentFlow";
import { Button } from "@/components/ui/button";
import { UPI_LIMIT, useAppStore, useContact, usePrimaryAccount, type PaymentIntent } from "@/store/useAppStore";
import { formatINR, sanitizeAmountInput } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** "3000.5" → "3,000.5" (Indian grouping) while typing. */
function formatGrouped(raw: string) {
  const [int, dec] = raw.split(".");
  const grouped = Number(int || "0").toLocaleString("en-IN");
  return dec !== undefined ? `${grouped}.${dec}` : grouped;
}

interface AmountScreenProps {
  contactId: string;
  initialAmount?: string;
  initialNote?: string;
  requestId?: string;
  mode: "pay" | "request";
  lockAmount: boolean;
}

export function AmountScreen({ contactId, initialAmount, initialNote, requestId, mode, lockAmount }: AmountScreenProps) {
  const t = useT();
  const router = useRouter();
  const contact = useContact(contactId);
  const primary = usePrimaryAccount();
  const createRequest = useAppStore((s) => s.createRequest);

  const [amount, setAmount] = useState(() => sanitizeAmountInput(initialAmount ?? ""));
  const [note, setNote] = useState(initialNote ?? "");
  const [accountId, setAccountId] = useState<string | undefined>(primary?.id);
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [sheet, setSheet] = useState(false);
  const [expand, setExpand] = useState(false);
  const accounts = useAppStore((s) => s.accounts);
  const goBack = useGoBack(`/chat/${contactId}`);
  const inputRef = useRef<HTMLInputElement>(null);

  // Lift the Next button above the on-screen keyboard while the amount is typed.
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setKeyboard(Math.max(0, window.innerHeight - vv.height - vv.offsetTop));
    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    onResize();
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  if (!contact) {
    return (
      <Screen title="Not found" closeIcon>
        <EmptyState icon={UserX} title="Payee not found" action={<Button asChild><Link href="/contacts">Choose someone</Link></Button>} />
      </Screen>
    );
  }

  const value = Number(amount || "0");
  const valid = value >= 1 && value <= 200000;
  const overLimit = value > UPI_LIMIT;
  const isRequest = mode === "request";

  const display = amount ? formatGrouped(amount) : "";

  const next = () => {
    if (!valid) return;
    if (isRequest) {
      pay();
      return;
    }
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setSheet(true);
  };

  const pay = () => {
    if (!valid) return;
    if (isRequest) {
      createRequest(contact.id, value, note);
      toast.success(`Requested ${formatINR(value)} from ${contact.name}`);
      router.replace(`/chat/${contact.id}`);
      return;
    }
    const acc = accountId ?? primary?.id;
    if (!acc) return;
    setSheet(false);
    setIntent({
      amount: value,
      accountId: acc,
      note,
      kind: contact.kind === "merchant" ? "merchant" : "p2p",
      category: contact.category,
      payee: { contactId: contact.id, name: contact.name, upiId: contact.upiId },
      requestId,
    });
  };

  const account = accounts.find((a) => a.id === accountId) ?? accounts[0];
  const bank = account ? getBank(account.bankId) : undefined;

  return (
    <div className="relative flex h-full flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Close">
          <X className="h-6 w-6" />
        </button>
        <span className="flex">
          <button type="button" onClick={() => toast("Only pay people you know and trust")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Safety tips">
            <CircleAlert className="h-6 w-6" />
          </button>
          <button type="button" onClick={() => toast(contact.upiId)} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Payee details">
            <MoreVertical className="h-6 w-6" />
          </button>
        </span>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 pb-24 text-center">
        <Avatar name={contact.name} color={contact.color} size={40} kind={contact.kind} />
        <p className="mt-3 text-[17px] tracking-wide">
          {isRequest ? "Requesting from" : "Paying"} {contact.name.split(" ")[0]}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[15px] tracking-wide">
          <ShieldCheck className="h-4 w-4 fill-success text-background" />
          Banking name: <span className="text-[17px]">{contact.name}</span>
        </p>

        <label
          htmlFor="amount"
          className="mt-4 flex cursor-text items-center justify-center"
          onClick={() => inputRef.current?.focus()}
          // Big amount; long amounts (e.g. 1,00,000) step down so they still fit on a phone.
          style={{ fontSize: display.length > 6 ? 56 : 72 }}
        >
          <span className="sr-only">Amount in rupees</span>
          <span className={cn("mr-1.5 text-[0.6em] font-normal", amount ? "text-foreground" : "text-muted-foreground")}>₹</span>
          <input
            ref={inputRef}
            id="amount"
            inputMode="decimal"
            autoComplete="off"
            autoFocus={!lockAmount}
            readOnly={lockAmount}
            value={display}
            onChange={(e) => setAmount(sanitizeAmountInput(e.target.value.replace(/,/g, "")))}
            placeholder="0"
            // Width hugs the text (commas/dots are narrower) so the amount stays centred.
            style={{ width: `${Math.max(0.6, [...(display || "0")].reduce((w, c) => w + (c === "," ? 0.32 : c === "." ? 0.3 : 0.62), 0.1))}em` }}
            className="min-w-[0.6em] bg-transparent text-center text-[1em] font-normal leading-none outline-none placeholder:text-muted-foreground"
          />
        </label>
        {lockAmount && <p className="mt-1 text-[12px] text-muted-foreground">Amount set by the {requestId ? "request" : "QR code"}</p>}

        <div className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#e9eef6] px-4 dark:bg-[#1D1D1D]">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 50))}
            placeholder={t("addNote")}
            aria-label={t("addNote")}
            style={{ width: `${Math.max(t("addNote").length + 1, note.length + 1)}ch` }}
            className="max-w-[260px] bg-transparent text-center text-[15px] outline-none placeholder:text-foreground"
          />
        </div>

        {overLimit && !isRequest && (
          <p className="mt-4 flex items-center gap-1.5 rounded-xl bg-warning-soft px-3 py-2 text-xs text-foreground" role="alert">
            <AlertTriangle className="h-4 w-4 text-warning" /> Above the ₹1,00,000 UPI per-transaction limit – your bank will decline it.
          </p>
        )}
        {value > 200000 && <p className="mt-2 text-xs text-destructive">Maximum amount is ₹2,00,000</p>}
      </main>

      {!sheet && (
        <button
          type="button"
          onClick={next}
          disabled={!valid}
          style={{ bottom: keyboard > 0 ? keyboard + 16 : undefined }}
          className="absolute right-5 bottom-5 inline-flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg transition-all disabled:opacity-40"
          aria-label={isRequest ? t("request") : "Next"}
        >
          <ArrowRight className="h-6 w-6" />
        </button>
      )}

      {sheet && account && bank && (
        <>
          <button type="button" className="absolute inset-0 z-10 cursor-default" aria-label="Close" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-[28px] bg-[#e9eef6] px-[22px] pt-7 pb-[calc(1.25rem+env(safe-area-inset-bottom))] dark:bg-[#2b2c2e]" role="dialog" aria-label="Select payment method">
            <p className="text-[14px] text-muted-foreground">Select payment method</p>
            <button type="button" onClick={() => accounts.length > 1 && setExpand((v) => !v)} className="mt-4 flex w-full items-center gap-4 py-2 text-left">
              <BankLogo bankId={account.bankId} size={44} width={64} logoScale={0.9} className="rounded-[4px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-medium tracking-wider">
                  {bank.name} ••••{account.accountNumber.slice(-4)}
                </span>
                <span className="block text-[13px] text-muted-foreground">{account.type} account</span>
              </span>
              {accounts.length > 1 && <ChevronDown className={cn("h-6 w-6 transition-transform", expand && "rotate-180")} />}
            </button>
            {expand && (
              <ul className="mt-1 border-t border-black/10 pt-1 dark:border-white/10">
                {accounts.filter((a) => a.id !== account.id).map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountId(a.id);
                        setExpand(false);
                      }}
                      className="flex w-full items-center gap-4 py-2.5 text-left"
                    >
                      <BankLogo bankId={a.bankId} size={44} width={64} logoScale={0.9} className="rounded-[4px]" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] font-medium tracking-wider">
                          {getBank(a.bankId).name} ••••{a.accountNumber.slice(-4)}
                        </span>
                        <span className="block text-[13px] text-muted-foreground">{a.type} account</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={pay} className="mt-5 flex h-[38px] w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-medium text-primary-foreground">
              <Fingerprint className="h-[17px] w-[17px]" /> Pay {formatINR(value)}
            </button>
            <div className="mt-5 flex items-center justify-center gap-2 opacity-70">
              <ShieldCheck className="h-[15px] w-[15px]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/upi-white.png" alt="UPI" width={56} height={20} style={{ width: 56, height: "auto" }} />
            </div>
          </div>
        </>
      )}

      {intent && (
        <PaymentFlow
          intent={intent}
          onCancel={() => setIntent(null)}
          onFinished={() => router.replace(`/chat/${contact.id}`)}
        />
      )}
    </div>
  );
}
