"use client";

import { useState } from "react";
import { Download, Eye, Fingerprint, ShieldCheck, Trash2, UserSearch } from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/components/layout/Screen";
import { BottomSheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";

export default function PrivacyPage() {
  const t = useT();
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const [confirm, setConfirm] = useState(false);

  const exportData = () => {
    const { user, accounts, contacts, transactions, requests, scratchCards, notifications, settings: st } = useAppStore.getState();
    const safeAccounts = accounts.map(({ pinHash: _pinHash, ...rest }) => rest);
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), app: BRAND.name, user, accounts: safeAccounts, contacts, transactions, requests, scratchCards, notifications, settings: st }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "z-and-o-pay-data.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Your data was exported");
  };

  return (
    <Screen title={t("privacy")}>
      <div className="mx-4 mt-2 flex gap-3 rounded-2xl bg-success-soft p-4 text-sm">
        <ShieldCheck className="h-6 w-6 shrink-0 text-success" />
        <p>
          Everything in {BRAND.name} stays on this device (localStorage). There is no server, and UPI PINs are stored only as
          salted SHA-256 hashes.
        </p>
      </div>

      <ul className="mt-4">
        <li>
          <label className="flex min-h-[64px] items-center gap-4 px-5">
            <UserSearch className="h-5 w-5 text-muted-foreground" />
            <span className="flex-1">
              <span className="block">Let contacts find me</span>
              <span className="block text-sm text-muted-foreground">Show your name when people search your number</span>
            </span>
            <Switch checked={settings.discoverable} onCheckedChange={(v) => updateSettings({ discoverable: v })} />
          </label>
        </li>
        <li>
          <label className="flex min-h-[64px] items-center gap-4 px-5">
            <Eye className="h-5 w-5 text-muted-foreground" />
            <span className="flex-1">
              <span className="block">Personalise offers</span>
              <span className="block text-sm text-muted-foreground">Use payment activity to suggest rewards</span>
            </span>
            <Switch checked={settings.personalisation} onCheckedChange={(v) => updateSettings({ personalisation: v })} />
          </label>
        </li>
        <li className="flex min-h-[64px] items-center gap-4 px-5">
          <Fingerprint className="h-5 w-5 text-muted-foreground" />
          <span className="flex-1">
            <span className="block">Screen lock</span>
            <span className="block text-sm text-muted-foreground">Uses your UPI PIN for every payment (always on)</span>
          </span>
        </li>
        <li>
          <button type="button" onClick={exportData} className="flex min-h-[64px] w-full items-center gap-4 px-5 text-left hover:bg-muted">
            <Download className="h-5 w-5 text-muted-foreground" />
            <span className="flex-1">
              <span className="block">Export my data</span>
              <span className="block text-sm text-muted-foreground">Download a JSON copy (PIN hashes excluded)</span>
            </span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => setConfirm(true)} className="flex min-h-[64px] w-full items-center gap-4 px-5 text-left text-destructive hover:bg-muted">
            <Trash2 className="h-5 w-5" />
            <span className="flex-1">
              <span className="block">Clear transaction history</span>
              <span className="block text-sm opacity-80">Balances are not changed</span>
            </span>
          </button>
        </li>
      </ul>

      <BottomSheet open={confirm} onOpenChange={setConfirm} title="Clear history?" description="All transactions on this device will be deleted. This cannot be undone.">
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={() => setConfirm(false)}>
            {t("cancel")}
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={() => {
              clearHistory();
              setConfirm(false);
              toast.success("Transaction history cleared");
            }}
          >
            Clear
          </Button>
        </div>
      </BottomSheet>
    </Screen>
  );
}
