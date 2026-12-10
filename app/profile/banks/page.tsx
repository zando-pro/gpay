"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, MoreVertical, Plus, Star, Trash2, Wallet } from "lucide-react";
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

  return (
    <Screen
      title={t("bankAccounts")}
      footer={
        <Button className="w-full" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4" /> Add bank account
        </Button>
      }
    >
      <ul className="space-y-3 px-4 py-4">
        {accounts.map((a) => {
          const bank = getBank(a.bankId);
          return (
            <li key={a.id} className="rounded-3xl border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <BankLogo bankId={a.bankId} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{bank.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {a.type} · {maskAccount(a.accountNumber)}
                  </p>
                </div>
                <button type="button" onClick={() => setMenuFor(a.id)} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label={`Options for ${bank.name}`}>
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                {a.isPrimary && <span className="rounded-full bg-primary-soft px-2.5 py-1 font-medium text-primary">Primary account</span>}
                {a.locked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-destructive-soft px-2.5 py-1 font-medium text-destructive">
                    <Lock className="h-3 w-3" /> UPI PIN locked
                  </span>
                )}
                <span className="text-muted-foreground">IFSC {a.ifsc} · Linked {formatDate(a.linkedAt)}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link href={`/balance?account=${a.id}`}>
                    <Wallet className="h-4 w-4" /> Balance
                  </Link>
                </Button>
                {a.locked ? (
                  <Button asChild size="sm" className="flex-1">
                    <Link href="/profile/pin?mode=forgot">Reset PIN</Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link href="/profile/pin">Change PIN</Link>
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <BottomSheet open={!!menuAcc} onOpenChange={(o) => !o && setMenuFor(null)} title={menuAcc ? getBank(menuAcc.bankId).name : ""}>
        {menuAcc && (
          <ul className="space-y-1">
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
