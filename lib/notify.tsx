"use client";

import { toast } from "sonner";
import { LogoMark } from "@/components/brand/Logo";
import { formatAmount } from "@/lib/format";
import { BRAND } from "@/lib/brand";
import { vibrate } from "@/lib/sound";

/** GPay-style heads-up banner: "You received ₹___". */
export function bannerReceived(name: string, amount: number) {
  // Heads-up banners are turned off; payments still appear in Notifications.
  if (BANNERS_ON) bannerToast(name, amount);
}

const BANNERS_ON = false;

function bannerToast(name: string, amount: number) {
  vibrate([40, 30, 40]);
  toast.custom(
    (id) => (
      <button
        type="button"
        onClick={() => toast.dismiss(id)}
        className="flex w-[min(356px,calc(100vw-32px))] items-center gap-3 rounded-2xl border bg-card p-3 text-left shadow-soft"
      >
        <LogoMark size={36} />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] text-muted-foreground">{BRAND.name} · now</span>
          <span className="block font-semibold text-foreground">You received {formatAmount(amount)}</span>
          <span className="block truncate text-sm text-muted-foreground">from {name}</span>
        </span>
      </button>
    ),
    { duration: 5000 }
  );
}

export function bannerInfo(message: string) {
  if (BANNERS_ON) toast(message, { icon: <LogoMark size={20} /> });
}
