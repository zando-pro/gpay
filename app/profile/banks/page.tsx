"use client";

import Link from "next/link";
import { useState } from "react";
import { KeyRound, Lock, MoreVertical, Plus, Star, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Screen } from "@/components/layout/Screen";
import { BankLogo } from "@/components/common/BankLogo";
import { LinkBankFlow } from "@/components/bank/LinkBankFlow";
import { BottomSheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatDate, maskAccount } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { comingSoon } from "@/lib/soon";

export default function BanksPage() {
  const t = useT();
  const user = useAppStore((s) => s.user);
  const accounts = useAppStore((s) => s.accounts);
  const addAccount = useAppStore((s) => s.addAccount);
  const removeAccount = useAppStore((s) => s.removeAccount);
  const setPrimary = useAppStore((s) => s.setPrimary);
  const [adding, setAdding] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const menuAcc = accounts.find((a) => a.id === menuFor);
  const removeAcc = accounts.find((a) => a.id === confirmRemove);

  if (adding) {
    return (
      <Screen title="Add bank account" onBack={() => setAdding(false)}>
        <div className="px-5 py-4">
          <LinkBankFlow
            phone={user?.phone ?? ""}
            onComplete={(bankId, pin, len, acc) => {
              addAccount(bankId, pin, len, acc);
              setAdding(false);
              toast.success(`${getBank(bankId).name} account added`);
            }}
          />
        </div>
      </Screen>
    );
  }

  const sheetRow = "flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 text-left hover:bg-muted";

  return (
    <Screen
      actions={
        <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full" aria-label="More options">
          <MoreVertical className="h-5 w-5" />
        </button>
      }
    >
      {/* Same layout as the Check balance list: big title, logo tile + "Bank name 1234" rows, text link to add. */}
      <div className="pb-10">
        <h1 className="px-5 pb-6 pt-2 text-[26px] font-normal">{t("bankAccounts")}</h1>
        <ul>
          {accounts.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => setMenuFor(a.id)}
                className="flex min-h-[67px] w-full items-center gap-4 px-5 text-left hover:bg-muted"
              >
                <BankLogo bankId={a.bankId} size={50} width={80} logoScale={0.98} className="rounded-[3px]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-normal">
                    {getBank(a.bankId).name} {a.accountNumber.slice(-4)}
                  </span>
                  {a.isPrimary && <span className="block text-[13px] text-muted-foreground">Primary account</span>}
                </span>
                {a.locked && <Lock className="h-5 w-5 text-destructive" />}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mx-5 mt-4 inline-flex min-h-[48px] items-center gap-2 text-[16px] text-primary"
        >
          <Plus className="h-5 w-5" /> Add bank account
        </button>
      </div>

      <BottomSheet
        open={!!menuAcc}
        onOpenChange={(o) => !o && setMenuFor(null)}
        title={menuAcc ? `${getBank(menuAcc.bankId).name} ${menuAcc.accountNumber.slice(-4)}` : ""}
        description={menuAcc ? `${menuAcc.type} · ${maskAccount(menuAcc.accountNumber)} · IFSC ${menuAcc.ifsc} · Linked ${formatDate(menuAcc.linkedAt)}` : undefined}
      >
        {menuAcc && (
          <ul className="space-y-1">
            <li>
              <Link href={`/balance?account=${menuAcc.id}`} className={sheetRow}>
                <Wallet className="h-5 w-5 text-primary" /> Check balance
              </Link>
            </li>
            <li>
              {menuAcc.locked ? (
                <Link href="/profile/pin?mode=forgot" className={`${sheetRow} text-destructive`}>
                  <Lock className="h-5 w-5" /> UPI PIN locked · Reset PIN
                </Link>
              ) : (
                <Link href="/profile/pin" className={sheetRow}>
                  <KeyRound className="h-5 w-5 text-primary" /> Change UPI PIN
                </Link>
              )}
            </li>
            <li>
              <button
                type="button"
                disabled={menuAcc.isPrimary}
                onClick={() => {
                  setPrimary(menuAcc.id);
                  setMenuFor(null);
                  toast.success("Primary account updated");
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 hover:bg-muted disabled:opacity-50"
              >
                <Star className="h-5 w-5 text-primary" /> {menuAcc.isPrimary ? "Already primary" : "Set as primary"}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setConfirmRemove(menuAcc.id);
                  setMenuFor(null);
                }}
                className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 text-destructive hover:bg-muted"
              >
                <Trash2 className="h-5 w-5" /> Remove account
              </button>
            </li>
          </ul>
        )}
      </BottomSheet>

      <BottomSheet
        open={!!removeAcc}
        onOpenChange={(o) => !o && setConfirmRemove(null)}
        title="Remove bank account?"
        description={removeAcc ? `${getBank(removeAcc.bankId).name} ${maskAccount(removeAcc.accountNumber)} will no longer be available for UPI payments.` : undefined}
      >
        <div className="flex gap-3 pt-2">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmRemove(null)}>
            {t("cancel")}
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={() => {
              if (!removeAcc) return;
              const ok = removeAccount(removeAcc.id);
              setConfirmRemove(null);
              if (ok) toast.success("Bank account removed");
              else toast.error("You need at least one bank account linked");
            }}
          >
            Remove
          </Button>
        </div>
      </BottomSheet>
    </Screen>
  );
}
