"use client";

import Link from "next/link";
import { useMemo } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { formatAmount, formatShortDate } from "@/lib/format";
import { useT } from "@/lib/i18n";

export function PendingRequests() {
  const t = useT();
  const requests = useAppStore((s) => s.requests);
  const contacts = useAppStore((s) => s.contacts);
  const declineRequest = useAppStore((s) => s.declineRequest);
  const pending = useMemo(
    () => requests.filter((r) => r.direction === "incoming" && r.status === "pending"),
    [requests]
  );

  if (pending.length === 0) return null;

  return (
    <section aria-label={t("pendingRequests")} className="px-4 pt-5">
      <h2 className="mb-2 text-[18px] font-medium">{t("pendingRequests")}</h2>
      <ul className="space-y-2">
        {pending.map((r) => {
          const c = contacts.find((x) => x.id === r.contactId);
          if (!c) return null;
          return (
            <li key={r.id} className="rounded-3xl border border-primary/30 bg-primary-soft p-4">
              <Link href={`/chat/${c.id}`} className="flex items-center gap-3">
                <Avatar name={c.name} color={c.color} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {c.name} requested {formatAmount(r.amount)}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {r.note ? `${r.note} · ` : ""}
                    {formatShortDate(r.createdAt)}
                  </p>
                </div>
              </Link>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    declineRequest(r.id);
                    toast("Request declined");
                  }}
                >
                  {t("decline")}
                </Button>
                <Button asChild size="sm" className="flex-1">
                  <Link href={`/pay/${c.id}?am=${r.amount}&tn=${encodeURIComponent(r.note ?? "")}&req=${r.id}`}>{t("pay")}</Link>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
