"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Bell, BellRing, Check, ChevronRight, History, KeyRound, Landmark, LockKeyhole, Moon, RotateCcw, ShieldCheck, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/components/layout/Screen";
import { Logo } from "@/components/brand/Logo";
import { BottomSheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ThemeMode } from "@/types";

function Row({ icon: Icon, label, sub, href, onClick, right }: { icon: LucideIcon; label: string; sub?: string; href?: string; onClick?: () => void; right?: React.ReactNode }) {
  const content = (
    <>
      <Icon className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.8} />
      <span className="min-w-0 flex-1">
        <span className="block text-[18px]">{label}</span>
        {sub && <span className="block truncate text-[16px] text-muted-foreground">{sub}</span>}
      </span>
      {right ?? <ChevronRight className="h-5 w-5 text-muted-foreground" />}
    </>
  );
  const cls = "flex min-h-[68px] w-full items-center gap-5 px-5 py-2 text-left hover:bg-muted";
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

export default function SettingsPage() {
  const t = useT();
  const router = useRouter();
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const signOut = useAppStore((s) => s.signOut);
  const [themeOpen, setThemeOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const themeLabel: Record<ThemeMode, string> = { light: "Light", dark: "Dark", system: "System default" };

  return (
    <Screen title="Settings" backHref="/profile">
      <section>
        <Row icon={Landmark} label="Bank accounts" sub="Add, remove or set primary" href="/profile/banks" />
        <Row icon={History} label="Transaction history" href="/history" />
        <Row icon={KeyRound} label={t("changePin")} href="/profile/pin" />
        <Row icon={LockKeyhole} label="Forgot UPI PIN" sub="Reset with debit card details" href="/profile/pin?mode=forgot" />
        <Row icon={Moon} label="Theme" sub={themeLabel[settings.theme]} onClick={() => setThemeOpen(true)} />
        <label className="flex min-h-[68px] items-center gap-5 px-5">
          <Bell className="h-6 w-6 text-primary" strokeWidth={1.8} />
          <span className="flex-1">
            <span className="block text-[18px]">{t("notifications")}</span>
            <span className="block text-[16px] text-muted-foreground">Banners for payments you receive</span>
          </span>
          <Switch checked={settings.notifications} onCheckedChange={(v) => updateSettings({ notifications: v })} aria-label="Payment notifications" />
        </label>
        <label className="flex min-h-[68px] items-center gap-5 px-5">
          <Ban className="h-6 w-6 text-primary" strokeWidth={1.8} />
          <span className="flex-1">
            <span className="block text-[18px]">Disable payments</span>
            <span className="block text-[16px] text-muted-foreground">Payments show &quot;blocked by the bank&quot;</span>
          </span>
          <Switch checked={!!settings.paymentsDisabled} onCheckedChange={(v) => updateSettings({ paymentsDisabled: v })} aria-label="Disable payments" />
        </label>
        <Row icon={BellRing} label="Notification centre" href="/notifications" />
        <Row icon={ShieldCheck} label={t("privacy")} href="/profile/privacy" />
        <Row icon={RotateCcw} label="Reset app" sub="Clear this device and start fresh" onClick={() => setResetOpen(true)} right={<span />} />
      </section>

      <footer className="mt-6 flex flex-col items-center gap-1 px-6 pb-10 text-center">
        <Logo size={22} />
        <p className="text-xs text-muted-foreground">Version 1.1.0</p>
      </footer>

      <BottomSheet open={themeOpen} onOpenChange={setThemeOpen} title="Theme">
        <ul className="space-y-1" role="radiogroup" aria-label="Theme">
          {(["light", "dark", "system"] as const).map((m) => (
            <li key={m}>
              <button
                type="button"
                role="radio"
                aria-checked={settings.theme === m}
                onClick={() => {
                  updateSettings({ theme: m });
                  setThemeOpen(false);
                }}
                className={cn("flex min-h-[52px] w-full items-center justify-between rounded-2xl px-3 hover:bg-muted", settings.theme === m && "bg-primary-soft")}
              >
                {themeLabel[m]}
                {settings.theme === m && <Check className="h-5 w-5 text-primary" />}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>

      <BottomSheet open={resetOpen} onOpenChange={setResetOpen} title="Reset app?" description="This clears your history, rewards and added bank accounts on this device and starts again with fresh sample data.">
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={() => setResetOpen(false)}>
            {t("cancel")}
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={() => {
              setResetOpen(false);
              signOut();
              router.replace("/");
              toast.success("App reset");
            }}
          >
            Reset
          </Button>
        </div>
      </BottomSheet>
    </Screen>
  );
}
