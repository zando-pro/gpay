"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  CreditCard,
  Globe,
  HandHeart,
  Landmark,
  MoreVertical,
  Plus,
  QrCode,
  Repeat,
  Settings,
  Trophy,
  CircleUser,
  UsersRound,
  WalletCards,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BottomNav } from "@/components/layout/BottomNav";
import { Avatar } from "@/components/common/Avatar";
import { NightHillsArt } from "@/components/brand/KitArt";
import { BottomSheet } from "@/components/ui/sheet";
import { useAppStore } from "@/store/useAppStore";
import { LANGUAGES, useT } from "@/lib/i18n";
import { comingSoon, shareApp } from "@/lib/soon";
import { cn } from "@/lib/utils";

function Row({
  icon: Icon,
  label,
  sub,
  href,
  onClick,
  right,
}: {
  icon: LucideIcon;
  label: string;
  sub?: string;
  href?: string;
  onClick?: () => void;
  right?: React.ReactNode;
}) {
  const content = (
    <>
      <Icon className={cn("h-[22px] w-[22px] shrink-0 text-primary", sub && "self-start mt-0.5")} strokeWidth={1.8} />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-medium leading-6">{label}</span>
        {sub && <span className="block truncate text-[15px] leading-5 text-muted-foreground">{sub}</span>}
      </span>
      {right}
    </>
  );
  const cls = "flex min-h-[54px] w-full items-center gap-4 px-[22px] py-2.5 text-left hover:bg-muted";
  if (href)
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {content}
    </button>
  );
}

/** Round "add" method with a dashed ring and a small plus badge. */
function AddMethod({ icon: Icon, label, sub, onClick }: { icon: LucideIcon; label: string; sub: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-2 text-center">
      <span className="relative inline-flex h-[60px] w-[60px] items-center justify-center rounded-full border border-dashed border-muted-foreground/60">
        <span className="inline-flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#0b57d0] text-white">
          <Icon className="h-5 w-5" />
        </span>
        <span className="absolute -bottom-0.5 -right-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-[#d3e3fd] text-[#0b57d0]">
          <Plus className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      </span>
      <span className="text-[17px] leading-tight">
        {label}
        <span className="mt-0.5 block text-[13px] text-muted-foreground">{sub}</span>
      </span>
    </button>
  );
}

export default function ProfilePage() {
  const t = useT();
  const user = useAppStore((s) => s.user);
  const accounts = useAppStore((s) => s.accounts);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const earned = useAppStore((s) => s.scratchCards.filter((c) => c.scratched).reduce((sum, c) => sum + c.amount, 0));
  const [langOpen, setLangOpen] = useState(false);

  if (!user) return null;
  const lang = LANGUAGES.find((l) => l.id === settings.language);

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(user.upiId);
      toast.success("UPI ID copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto pb-6">
        {/* Profile header */}
        <div className="relative h-[236px] overflow-hidden">
          <NightHillsArt />
          <Link href="/profile/settings" className="tap absolute right-1 top-1 inline-flex items-center justify-center rounded-full" aria-label="Settings">
            <MoreVertical className="h-6 w-6" />
          </Link>
          <div className="absolute inset-x-0 bottom-3 flex items-end gap-3 px-[22px]">
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[28px] font-normal leading-8">{user.name}</h1>
              <button type="button" onClick={copyUpi} className="mt-3 block text-left text-[16px] leading-6" aria-label="Copy UPI ID">
                UPI ID:
                <span className="flex items-center gap-1.5">
                  {user.upiId}
                  <Copy className="h-3.5 w-3.5 opacity-60" />
                </span>
              </button>
              <p className="mt-1.5 flex items-center gap-2.5 text-[16px]">
                {user.phone}
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#0b57d0] px-2.5 text-[15px] text-white">
                  <BadgeCheck className="h-4 w-4" /> UPI number
                </span>
              </p>
            </div>
            <Link href="/my-qr" className="relative mb-1 shrink-0 rounded-full border-2 border-muted-foreground/40 p-[3px]" aria-label={t("myQr")}>
              <Avatar name={user.name} color={user.color} size={70} />
              <span className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-[#303030] text-white">
                <QrCode className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>

        {/* Reward / referral pills */}
        <div className="grid grid-cols-2 gap-2 px-[22px] pt-3">
          <Link href="/rewards" className="flex h-[58px] items-center gap-3 rounded-full bg-[#fdf0d0] px-4 text-[#7a5300] dark:bg-[#3b3014] dark:text-[#F5BC48]">
            <Trophy className="h-5 w-5 shrink-0" />
            <span className="leading-tight">
              <span className="block text-[17px] font-medium">₹{earned}</span>
              <span className="block text-[12px] opacity-90">Rewards earned</span>
            </span>
          </Link>
          <button type="button" onClick={shareApp} className="flex h-[58px] items-center gap-3 rounded-full bg-[#d7f0f3] px-4 text-left text-[#005a63] dark:bg-[#1d3a3d] dark:text-[#9fe0ea]">
            <UsersRound className="h-5 w-5 shrink-0" />
            <span className="leading-tight">
              <span className="block text-[17px] font-medium">Get ₹200</span>
              <span className="block text-[12px] opacity-90">Invite friends</span>
            </span>
          </button>
        </div>

        {/* Payment methods */}
        <section className="mx-4 mt-3 rounded-2xl bg-card px-3.5 pb-4 pt-3.5">
          <Link href="/profile/banks" className="flex items-center justify-between">
            <h2 className="text-[17px] font-medium">Set up payment methods 1/3</h2>
            <ChevronRight className="h-5 w-5 text-primary" />
          </Link>
          <div className="mt-4 grid grid-cols-3 items-start">
            <Link href="/profile/banks" className="flex flex-col items-center gap-2 text-center">
              <span className="inline-flex h-[60px] w-[60px] items-center justify-center text-primary">
                <Landmark className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <span className="text-[17px] leading-tight">
                Bank account
                <span className="mt-0.5 block text-[13px] text-muted-foreground">
                  {accounts.length} account{accounts.length === 1 ? "" : "s"}
                </span>
              </span>
            </Link>
            <AddMethod icon={WalletCards} label="RuPay credit card" sub="Pay with UPI" onClick={() => comingSoon("Credit card on UPI")} />
            <button type="button" onClick={() => comingSoon("UPI Lite")} className="flex flex-col items-center gap-2 text-center">
              <span className="inline-flex h-[60px] w-[60px] items-center justify-center text-primary">
                <Zap className="h-8 w-8" strokeWidth={1.6} />
              </span>
              <span className="text-[17px] leading-tight">
                UPI Lite
                <span className="mt-0.5 block text-[13px] text-[#b06000] dark:text-[#F5BC48]">Balance: 200</span>
              </span>
            </button>
          </div>
        </section>

        <section className="pt-3">
          <Row
            icon={CreditCard}
            label="Pay with credit or debit cards"
            sub="Contactless payments, bills, and more"
            onClick={() => comingSoon("Card payments")}
            right={<span className="self-start pt-1 text-[15px] font-medium text-primary">Add</span>}
          />
          <Row icon={QrCode} label="Your QR code" sub="use to receive money from any UPI app" href="/my-qr" />
          <Row icon={Repeat} label="Autopay" sub="No pending requests" onClick={() => comingSoon("Autopay")} />
          <Row icon={HandHeart} label="UPI Circle" sub="Help people you trust make UPI payments" onClick={() => comingSoon("UPI Circle")} />
          <Row icon={Settings} label="Settings" href="/profile/settings" />
          <Row icon={CircleUser} label="Manage account" href="/profile/privacy" />
          <Row icon={CircleHelp} label="Get help" onClick={() => comingSoon("Help")} />
          <Row icon={Globe} label={t("language")} sub={lang?.label ?? "English"} onClick={() => setLangOpen(true)} />
        </section>

        <BottomSheet open={langOpen} onOpenChange={setLangOpen} title={t("language")}>
          <ul className="space-y-1" role="radiogroup" aria-label={t("language")}>
            {LANGUAGES.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={settings.language === l.id}
                  onClick={() => {
                    updateSettings({ language: l.id });
                    setLangOpen(false);
                  }}
                  className={cn("flex min-h-[56px] w-full items-center justify-between rounded-2xl px-3 text-left hover:bg-muted", settings.language === l.id && "bg-primary-soft")}
                >
                  <span>
                    <span className="block font-medium">{l.native}</span>
                    <span className="block text-xs text-muted-foreground">{l.label}</span>
                  </span>
                  {settings.language === l.id && <Check className="h-5 w-5 text-primary" />}
                </button>
              </li>
            ))}
          </ul>
        </BottomSheet>
      </main>
      <BottomNav />
    </div>
  );
}
