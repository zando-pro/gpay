"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { toBlob } from "html-to-image";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, CircleHelp, Copy, Download, FileQuestion, Loader2, MoreVertical, Share2, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Screen, useGoBack } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { TxnIcon } from "@/components/history/TxnRow";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatAmount, formatDateTime, formatTime, maskAccount, maskUpi, upiApp } from "@/lib/format";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function ReceiptScreen({ txnId }: { txnId: string }) {
  const txn = useAppStore((s) => s.transactions.find((t) => t.id === txnId));
  const contact = useAppStore((s) => (txn?.contactId ? s.contacts.find((c) => c.id === txn.contactId) : undefined));
  const account = useAppStore((s) => (txn ? s.accounts.find((a) => a.id === txn.accountId) : undefined));
  const toAccount = useAppStore((s) => (txn?.toAccountId ? s.accounts.find((a) => a.id === txn.toAccountId) : undefined));
  const user = useAppStore((s) => s.user);
  const ref = useRef<HTMLDivElement>(null);
  const [sharing, setSharing] = useState(false);
  const [open, setOpen] = useState(false);
  const goBack = useGoBack("/history");

  if (!txn) {
    return (
      <Screen title="Receipt">
        <EmptyState icon={FileQuestion} title="Transaction not found" action={<Button asChild><Link href="/history">View history</Link></Button>} />
      </Screen>
    );
  }

  const success = txn.status === "success";
  const sent = txn.direction === "sent";
  const bank = account ? getBank(account.bankId) : undefined;
  const t0 = new Date(txn.createdAt).getTime();
  const at = (ms: number) => formatTime(new Date(t0 + ms).toISOString());

  const timeline = [
    { label: sent ? "Payment started" : "Payment initiated by sender", time: at(0), ok: true },
    {
      label: sent ? `Debited from ${bank ? `${bank.name} ${maskAccount(account!.accountNumber)}` : "your bank account"}` : "Debited from sender's bank",
      time: at(2000),
      ok: success,
    },
    {
      label: sent ? `Credited to ${txn.counterpartyName}` : `Credited to ${bank ? `${bank.name} ${maskAccount(account!.accountNumber)}` : "your account"}`,
      time: at(3000),
      ok: success,
    },
  ];

  const copy = async (v: string) => {
    try {
      await navigator.clipboard.writeText(v);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const shareReceipt = async () => {
    if (!ref.current) return;
    setSharing(true);
    try {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
      const blob = await toBlob(ref.current, { pixelRatio: 2.5, cacheBust: true, backgroundColor: bg ? `hsl(${bg})` : "#fff" });
      if (!blob) throw new Error("render failed");
      const file = new File([blob], `receipt-${txn.upiRef}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${BRAND.name} receipt` });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast.success("Receipt image downloaded");
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) toast.error("Could not create the receipt image");
    } finally {
      setSharing(false);
    }
  };

  const details: [label: string, value: string, sub?: string][] = [
    ["UPI transaction ID", txn.upiRef],
    [
      sent ? `To: ${txn.counterpartyName}` : `From: ${txn.counterpartyName}`,
      "",
      `${maskUpi(txn.counterpartyUpi)} on ${upiApp(txn.counterpartyUpi)}`,
    ],
  ];
  if (bank && account && user) details.push([`${sent ? "From" : "To"}: ${user.name.toUpperCase()} (${bank.name})`, "", `${maskUpi(user.upiId)} on Google Pay`]);
  if (toAccount) details.push([`Transferred to: ${getBank(toAccount.bankId).name} ${maskAccount(toAccount.accountNumber)}`, ""]);
  details.push(["Google transaction ID", txn.id]);
  if (txn.note) details.push(["Note", txn.note]);
  for (const [k, v] of Object.entries(txn.meta ?? {})) details.push([k, v]);

  return (
    <div className="flex h-full flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <span className="flex">
          <button type="button" onClick={shareReceipt} disabled={sharing} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Download receipt">
            {sharing ? <Loader2 className="h-6 w-6 animate-spin" /> : <Download className="h-6 w-6" />}
          </button>
          {contact ? (
            <Link href={`/chat/${contact.id}`} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Open chat">
              <MoreVertical className="h-6 w-6" />
            </Link>
          ) : (
            <span className="w-11" />
          )}
        </span>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div ref={ref} className="bg-background px-[22px] pb-6">
          <div className="flex flex-col items-center text-center">
            <TxnIcon txn={txn} contact={contact} size={52} />
            <p className="mt-3 text-[17px] font-medium tracking-wide">
              {txn.kind === "self" ? "Self transfer to" : sent ? "To" : "From"} {txn.counterpartyName}
            </p>
            <p className={cn("mt-4 flex items-start", !success && "text-muted-foreground")}>
              <span className="mr-1.5 mt-2 text-[32px] leading-none">₹</span>
              <span className="text-[52px] font-normal leading-none">{formatAmount(txn.amount).replace("₹", "")}</span>
            </p>
            {txn.category && (
              <span className="mt-4 rounded-md bg-muted px-3 py-1 text-[13px] text-foreground/90">{txn.category}</span>
            )}
            {success && sent && contact && (
              <Link
                href={`/pay/${contact.id}`}
                className="mt-4 inline-flex h-[38px] items-center rounded-full bg-primary/15 px-7 text-[15px] font-medium text-primary"
              >
                Pay again
              </Link>
            )}
            <p className={`mt-5 flex items-center gap-1.5 text-[15px] ${success ? "font-medium" : "font-bold"}`}>
              {success ? <CheckCircle2 className="h-4 w-4 fill-success text-background" /> : <XCircle className="h-4 w-4 fill-destructive text-background" />}
              {success ? "Completed" : "Failed"}
            </p>
            {txn.failureReason && <p className="mt-2 text-[14px] text-destructive">{txn.failureReason}</p>}
            <span className="mt-3 block h-px w-[220px] bg-border" />
            <p className="mt-3 text-[15px] font-medium">{formatDateTime(txn.createdAt)}</p>
          </div>

          <div className="mt-8 rounded-xl border">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex w-full items-center gap-4 border-b px-4 py-3.5 text-left"
              aria-expanded={open}
            >
              {bank && account ? (
                <>
                  <BankLogo bankId={account.bankId} size={30} width={44} logoScale={0.9} className="rounded-[3px]" />
                  <span className="flex-1 text-[17px] tracking-wider">
                    {bank.name} ••••{account.accountNumber.slice(-4)}
                  </span>
                </>
              ) : (
                <span className="flex-1 text-[17px]">Bank account removed</span>
              )}
              {open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </button>

            {open && (
              <ol className="border-b px-4 py-4" aria-label="Status timeline">
                {timeline.map((s, i) => (
                  <li key={s.label} className="relative flex items-center gap-4 pb-6 last:pb-0">
                    {i < timeline.length - 1 && <span className="absolute left-[7px] top-4 h-[calc(100%-8px)] w-px bg-muted-foreground/50" aria-hidden />}
                    {i === 0 ? (
                      <span className="relative z-[1] h-[14px] w-[14px] rounded-full bg-primary" />
                    ) : s.ok ? (
                      <CheckCircle2 className="relative z-[1] h-[15px] w-[15px] fill-success text-background" />
                    ) : (
                      <XCircle className="relative z-[1] h-[15px] w-[15px] fill-destructive text-background" />
                    )}
                    <span className={cn("flex-1 text-[17px]", i === timeline.length - 1 && s.ok && "text-success")}>
                      {s.label}
                      <span className="block text-[12px] text-muted-foreground">{s.ok ? s.time : "Not completed"}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}

            <dl className="space-y-4 px-4 py-4">
              {details.map(([label, value, sub]) => (
                <div key={label}>
                  <dt className="text-[15px]">{label}</dt>
                  {value && (
                    <dd className="mt-1 flex items-center gap-1.5 break-all text-[13px] text-muted-foreground">
                      {value}
                      {(label.includes("transaction ID")) && (
                        <button type="button" onClick={() => copy(value)} className="inline-flex h-6 w-6 items-center justify-center text-primary" aria-label={`Copy ${label}`}>
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </dd>
                  )}
                  {sub && <dd className="mt-1 text-[13px] tracking-wide text-muted-foreground">{sub}</dd>}
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-8 flex flex-col items-center gap-0.5 pb-2" aria-label="Powered by UPI">
            <span className="text-[8px] font-semibold tracking-[0.28em] text-muted-foreground/70">POWERED BY</span>
            <span className="text-[18px] font-extrabold italic leading-none tracking-tight">
              <span className="text-[#0b7d3e]">U</span>
              <span className="text-[#ec7a2c]">P</span>
              <span className="text-[#0b7d3e]">I</span>
            </span>
          </div>

        </div>
      </main>

      <div className="shrink-0 rounded-t-[28px] bg-[#e9eef6] px-[18px] pb-6 pt-5 dark:bg-[#2b2c2e] safe-bottom">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button type="button" onClick={() => toast("Help is coming soon")} className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-lg border border-input px-4 text-[14px] font-medium">
            <CircleHelp className="h-4 w-4" /> Having issues?
          </button>
          <button type="button" onClick={shareReceipt} disabled={sharing} className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-lg border border-input px-4 text-[14px] font-medium disabled:opacity-60">
            {sharing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />} Share
          </button>
          <button type="button" onClick={() => toast("Split expense is coming soon")} className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-lg border border-input px-4 text-[14px] font-medium">
            <Users className="h-4 w-4" /> Split expense
          </button>
        </div>
      </div>
    </div>
  );
}
