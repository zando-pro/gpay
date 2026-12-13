"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BadgeCheck, MoreVertical, Phone, SendHorizontal, UserX } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { Screen, useGoBack } from "@/components/layout/Screen";
import { RequestBubble, TxnBubble } from "@/components/pay/ChatBubble";
import { Button } from "@/components/ui/button";
import { useAppStore, useContact } from "@/store/useAppStore";
import { formatDayLabel, formatPhone, isSameDay } from "@/lib/format";
import { useT } from "@/lib/i18n";
import type { MoneyRequest, Transaction } from "@/types";

type Item = { kind: "txn"; at: string; txn: Transaction } | { kind: "req"; at: string; req: MoneyRequest };

export function ChatScreen({ contactId }: { contactId: string }) {
  const t = useT();
  const contact = useContact(contactId);
  const transactions = useAppStore((s) => s.transactions);
  const requests = useAppStore((s) => s.requests);
  const declineRequest = useAppStore((s) => s.declineRequest);
  const cancelRequest = useAppStore((s) => s.cancelRequest);
  const endRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const goBack = useGoBack("/");
  const [draft, setDraft] = useState("");

  const items = useMemo<Item[]>(() => {
    const list: Item[] = [
      ...transactions
        .filter((x) => x.contactId === contactId)
        .map((txn) => ({ kind: "txn" as const, at: txn.createdAt, txn })),
      ...requests.filter((r) => r.contactId === contactId).map((req) => ({ kind: "req" as const, at: req.createdAt, req })),
    ];
    return list.sort((a, b) => a.at.localeCompare(b.at));
  }, [transactions, requests, contactId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [items.length]);

  if (!contact) {
    return (
      <Screen title="Not found">
        <EmptyState icon={UserX} title="Contact not found" body="This person may have been removed." action={<Button asChild><Link href="/contacts">Browse contacts</Link></Button>} />
      </Screen>
    );
  }

  const isMerchant = contact.kind === "merchant";

  const sendMessage = () => {
    const amt = Number(draft.replace(/[^\d.]/g, ""));
    if (!isMerchant && amt >= 1) {
      router.push(`/pay/${contact.id}?mode=request&am=${amt}`);
      return;
    }
    if (draft.trim()) toast("Type an amount and tap send to request money");
    setDraft("");
  };

  return (
    <div className="flex h-full flex-col bg-background">
      <header className="flex min-h-[72px] shrink-0 items-center gap-2 bg-nav px-1.5 pb-3 pt-[calc(env(safe-area-inset-top)+0.6rem)]">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <Avatar name={contact.name} color={contact.color} size={36} kind={contact.kind} />
        <div className="min-w-0 flex-1 pl-1.5">
          <p className="flex items-center gap-1 truncate text-[17px] font-medium">
            {contact.name}
            {contact.verified && isMerchant && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified" />}
          </p>
          <p className="truncate text-[15px] text-muted-foreground">{contact.phone ? formatPhone(contact.phone) : contact.upiId}</p>
        </div>
        {contact.phone && (
          <a href={`tel:+91${contact.phone}`} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label={`Call ${contact.name}`}>
            <Phone className="h-5 w-5" fill="currentColor" />
          </a>
        )}
        <button type="button" onClick={() => toast(contact.upiId)} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Contact details">
          <MoreVertical className="h-6 w-6" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain">
        <div className="space-y-4 px-4 py-4">

          {items.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No payments yet. Tap <span className="font-medium text-foreground">Pay</span> to send money to {contact.name.split(" ")[0]}.
            </p>
          )}

          {items.map((item, i) => {
            const prev = items[i - 1];
            const showDate = !prev || !isSameDay(new Date(prev.at), new Date(item.at));
            return (
              <div key={item.kind === "txn" ? item.txn.id : item.req.id} className="space-y-4">
                {showDate && (
                  <div className="flex items-center gap-4 py-1">
                    <span className="h-px flex-1 bg-border" />
                    <span className="text-[13px] text-muted-foreground">{formatDayLabel(item.at)}</span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                )}
                {item.kind === "txn" ? (
                  <TxnBubble txn={item.txn} />
                ) : (
                  <RequestBubble
                    req={item.req}
                    contact={contact}
                    onDecline={() => {
                      declineRequest(item.req.id);
                      toast("Request declined");
                    }}
                    onCancel={() => {
                      cancelRequest(item.req.id);
                      toast("Request cancelled");
                    }}
                  />
                )}
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </main>

      <div className="flex shrink-0 items-center gap-2 px-4 pb-4 pt-2 safe-bottom">
        <Link href={`/pay/${contact.id}`} className="inline-flex h-[38px] items-center rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground">
          {t("pay")}
        </Link>
        <form
          className="flex h-[46px] min-w-0 flex-1 items-center rounded-full bg-card pl-5 pr-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 60))}
            placeholder={isMerchant ? "Message..." : "Message or amount to request"}
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className="inline-flex h-9 w-9 items-center justify-center rounded-full" aria-label="Send">
            <SendHorizontal className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
