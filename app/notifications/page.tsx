"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Bell, BellOff, Gift, HandCoins, IndianRupee, Info } from "lucide-react";
import { Screen } from "@/components/layout/Screen";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { formatShortDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types";

const ICONS: Record<AppNotification["kind"], typeof Bell> = {
  payment: IndianRupee,
  request: HandCoins,
  reward: Gift,
  system: Info,
};

export default function NotificationsPage() {
  const t = useT();
  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationsRead);
  const clear = useAppStore((s) => s.clearNotifications);

  // Mark everything as read when leaving the screen.
  useEffect(() => () => markRead(), [markRead]);

  return (
    <Screen
      title={t("notifications")}
      actions={
        notifications.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear all
          </Button>
        ) : undefined
      }
    >
      {notifications.length === 0 ? (
        <EmptyState icon={BellOff} title="No notifications" body="Payments, requests and rewards will show up here." />
      ) : (
        <ul className="pb-8">
          {notifications.map((n) => {
            const Icon = ICONS[n.kind];
            const body = (
              <>
                <span className={cn("mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full", n.kind === "payment" ? "bg-success-soft text-success" : "bg-primary-soft text-primary")}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className={cn("text-[16px]", !n.read && "font-semibold")}>{n.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatShortDate(n.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{n.body}</span>
                </span>
                {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
              </>
            );
            return (
              <li key={n.id}>
                {n.href ? (
                  <Link href={n.href} className={cn("flex gap-3 px-4 py-3 hover:bg-muted", !n.read && "bg-primary-soft/40")}>
                    {body}
                  </Link>
                ) : (
                  <div className={cn("flex gap-3 px-4 py-3", !n.read && "bg-primary-soft/40")}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Screen>
  );
}
