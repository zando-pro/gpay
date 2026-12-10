"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BadgeCheck, Loader2, MoreVertical, UserPlus, UserRound, UserRoundCheck } from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { useGoBack } from "@/components/layout/Screen";
import { SelfTransferPicker } from "@/components/pay/SelfTransferPicker";
import { useAppStore } from "@/store/useAppStore";
import { IFSC_REGEX, PHONE_REGEX, isVpa, nameFromVpa } from "@/lib/upi";
import { formatPhone } from "@/lib/format";
import { colorFor, cn, sleep } from "@/lib/utils";
import { comingSoon } from "@/lib/soon";
import { BRAND } from "@/lib/brand";
import type { Contact } from "@/types";

export type PayeeMode = "phone" | "upi" | "bank";

function PersonRow({ c }: { c: Contact }) {
  return (
    <li>
      <Link href={`/chat/${c.id}`} className="flex min-h-[56px] items-center gap-3 px-[22px] py-2 hover:bg-muted">
        <Avatar name={c.name} color={c.color} size={32} />
        <span className="min-w-0">
          <span className="block truncate text-[15px] leading-5">{c.name}</span>
          <span className="block truncate text-[13px] leading-4 text-muted-foreground">{c.phone ? formatPhone(c.phone) : c.upiId}</span>
        </span>
      </Link>
    </li>
  );
}

function TopBar({ title }: { title?: string }) {
  const goBack = useGoBack("/");
  return (
    <header className="flex h-16 shrink-0 items-center gap-1 px-1.5">
      <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
        <ArrowLeft className="h-6 w-6" />
      </button>
      <h1 className="flex-1 truncate pl-3 text-[22px] font-normal">{title}</h1>
      <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="More options">
        <MoreVertical className="h-6 w-6" />
      </button>
    </header>
  );
}

/* ---------------- Pay anyone (UPI ID or number) ---------------- */

function PayAnyone({ initialPhone }: { initialPhone?: string }) {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const addOrGetContact = useAppStore((s) => s.addOrGetContact);
  const [value, setValue] = useState(initialPhone?.replace(/\D/g, "").slice(0, 10) ?? "");
  const [numeric, setNumeric] = useState(Boolean(initialPhone));
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState<{ name: string; upiId: string; phone?: string } | null>(null);

  const people = useMemo(() => contacts.filter((c) => c.kind === "person"), [contacts]);
  const recent = useMemo(
    () => [...people].filter((c) => c.lastPaidAt).sort((a, b) => (b.lastPaidAt ?? "").localeCompare(a.lastPaidAt ?? "")).slice(0, 2),
    [people]
  );
  const all = useMemo(() => [...people].sort((a, b) => a.name.localeCompare(b.name)), [people]);

  const v = value.trim();
  const digits = v.replace(/\D/g, "");
  const isPhone = /^\d+$/.test(v) && PHONE_REGEX.test(digits);
  const valid = isPhone || isVpa(v);

  const verify = async () => {
    if (!valid) return;
    setBusy(true);
    await sleep(800);
    setBusy(false);
    if (isPhone) {
      const existing = contacts.find((c) => c.phone === digits);
      setVerified(existing ? { name: existing.name, upiId: existing.upiId, phone: digits } : { name: formatPhone(digits), upiId: `${digits}@${BRAND.upiHandle}`, phone: digits });
    } else {
      const existing = contacts.find((c) => c.upiId.toLowerCase() === v.toLowerCase());
      setVerified(existing ? { name: existing.name, upiId: existing.upiId } : { name: nameFromVpa(v), upiId: v });
    }
  };

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <main className="flex-1 overflow-y-auto pb-8">
        <div className="px-[22px]">
          <h1 className="text-[22px] font-normal">Pay anyone</h1>
          <p className="mt-0.5 text-[11px]">Pay any UPI app using name, number or UPI ID</p>
          <form
            className="mt-4 flex items-center gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void verify();
            }}
          >
            <div className="flex h-[52px] min-w-0 flex-1 items-center rounded border border-input pl-4 focus-within:border-primary">
              <input
                autoFocus
                inputMode={numeric ? "numeric" : "email"}
                autoCapitalize="none"
                autoCorrect="off"
                value={value}
                onChange={(e) => {
                  setValue(numeric ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value.trim());
                  setVerified(null);
                }}
                placeholder="Enter UPI ID or number"
                aria-label="UPI ID or mobile number"
                className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => setNumeric((n) => !n)}
                className="h-8 border-l border-border px-4 text-[17px] text-primary"
                aria-pressed={numeric}
                aria-label="Number keypad"
              >
                {numeric ? "abc" : "123"}
              </button>
            </div>
            <Link href="/contacts" className="tap -mr-2 inline-flex items-center justify-center text-primary" aria-label="Pick from contacts">
              <UserRound className="h-6 w-6" fill="currentColor" />
            </Link>
          </form>
        </div>

        {valid && !verified && (
          <button type="button" onClick={verify} disabled={busy} className="flex min-h-[60px] w-full items-center gap-3 px-[22px] text-left hover:bg-muted">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tile text-tile-foreground">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            </span>
            <span>
              <span className="block text-[15px]">Pay {isPhone ? formatPhone(digits) : v}</span>
              <span className="block text-[13px] text-muted-foreground">{busy ? "Verifying…" : "Tap to verify the name"}</span>
            </span>
          </button>
        )}

        {verified && (
          <div className="mx-[22px] mt-4 rounded-2xl bg-card p-4">
            <div className="flex items-center gap-3">
              <Avatar name={verified.name} color={colorFor(verified.name)} size={40} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 text-[17px]">
                  {verified.name} <BadgeCheck className="h-4 w-4 text-primary" />
                </p>
                <p className="truncate text-[13px] text-muted-foreground">{verified.upiId}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const c = addOrGetContact(verified);
                router.replace(`/chat/${c.id}`);
              }}
              className="mt-4 h-10 w-full rounded-full bg-primary text-[15px] font-medium text-primary-foreground"
            >
              Continue
            </button>
          </div>
        )}

        {recent.length > 0 && (
          <>
            <h2 className="px-[22px] pb-2 pt-8 text-[22px] font-normal">Recent</h2>
            <ul>{recent.map((c) => <PersonRow key={`r-${c.id}`} c={c} />)}</ul>
          </>
        )}

        <h2 className="px-[22px] pb-2 pt-8 text-[22px] font-normal">All people on UPI</h2>
        <ul>
          <li>
            <Link href="/self-transfer" className="flex min-h-[56px] items-center gap-3 px-[22px] py-2 hover:bg-muted">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tile text-tile-foreground">
                <UserRoundCheck className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[15px] leading-5">Self transfer</span>
                <span className="block text-[13px] leading-4 text-muted-foreground">Transfer money between your accounts</span>
              </span>
            </Link>
          </li>
          <li>
            <button type="button" onClick={() => comingSoon("Split expense")} className="flex min-h-[56px] w-full items-center gap-3 px-[22px] py-2 text-left hover:bg-muted">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-tile text-tile-foreground">
                <UserPlus className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[15px] leading-5">Split expense</span>
                <span className="block text-[13px] leading-4 text-muted-foreground">Share expenses with a group</span>
              </span>
            </button>
          </li>
          {all.map((c) => (
            <PersonRow key={c.id} c={c} />
          ))}
        </ul>
      </main>
    </div>
  );
}

/* ---------------- Bank transfer: To others / To self ---------------- */

function BankTransfer() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const addOrGetContact = useAppStore((s) => s.addOrGetContact);
  const [tab, setTab] = useState<"others" | "self">("others");
  const [acc, setAcc] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [name, setName] = useState("");

  const recent = useMemo(() => contacts.filter((c) => c.accountNumber).slice(0, 4), [contacts]);
  const accValid = /^\d{9,18}$/.test(acc);
  const ifscValid = IFSC_REGEX.test(ifsc);
  const valid = accValid && ifscValid && name.trim().length >= 2;

  const field = "h-[50px] w-full rounded border border-input bg-transparent px-4 text-[17px] outline-none placeholder:text-muted-foreground focus:border-primary";

  return (
    <div className="flex h-full flex-col">
      <TopBar title="Bank transfer" />
      <div className="flex shrink-0 border-b border-border pt-6" role="tablist">
        {(["others", "self"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cn("relative flex-1 pb-2 text-[17px]", tab === k ? "text-primary" : "text-foreground")}
          >
            {k === "others" ? "To others" : "To self"}
            {tab === k && <span className="absolute bottom-0 left-1/2 h-[3px] w-[72px] -translate-x-1/2 rounded-t-full bg-primary" />}
          </button>
        ))}
      </div>

      {tab === "self" ? (
        <SelfTransferPicker />
      ) : (
        <main className="flex-1 overflow-y-auto pb-8">
          <form
            className="space-y-4 px-[22px]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              const c = addOrGetContact({ name: name.trim(), upiId: `${acc}@${ifsc.toLowerCase()}.ifsc.npci`, accountNumber: acc, ifsc });
              router.replace(`/chat/${c.id}`);
            }}
          >
            <h2 className="pb-1 pt-6 text-[22px] font-normal">Receiver&apos;s bank details</h2>
            <input
              inputMode="numeric"
              value={acc}
              onChange={(e) => setAcc(e.target.value.replace(/\D/g, "").slice(0, 18))}
              placeholder="Bank account number"
              aria-label="Bank account number"
              className={field}
            />
            <div className="relative">
              <input
                autoCapitalize="characters"
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11))}
                placeholder="IFSC code"
                aria-label="IFSC code"
                className={cn(field, "pr-32")}
              />
              <button type="button" onClick={() => comingSoon("IFSC search")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-primary">
                search for IFSC
              </button>
            </div>
            {accValid && ifscValid && (
              <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Receiver's name" aria-label="Receiver's name" className={field} />
            )}
            {ifsc.length === 11 && !ifscValid && <p className="text-[13px] text-destructive">Invalid IFSC</p>}
            <button
              type="submit"
              disabled={!valid}
              className="h-[34px] w-full rounded-full bg-primary text-[15px] font-medium text-primary-foreground disabled:bg-[#e3e3e3] disabled:text-muted-foreground dark:disabled:bg-[#292A2C]"
            >
              Continue
            </button>
            <p className="text-center text-[13px] leading-4">This information will be saved as per {BRAND.name} Terms of Service and Privacy Policy</p>
          </form>

          {recent.length > 0 && (
            <>
              <h2 className="px-[22px] pb-4 pt-8 text-[22px] font-normal">Recent transfers</h2>
              <ul className="flex gap-6 px-[22px]">
                {recent.map((c) => (
                  <li key={c.id}>
                    <Link href={`/chat/${c.id}`} className="flex w-12 flex-col items-center gap-2 text-center">
                      <Avatar name={c.name} color={c.color} size={40} />
                      <span className="w-14 truncate text-[13px]">{c.name.split(" ")[0]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </main>
      )}
    </div>
  );
}

export function NewPayeeScreen({ mode, initialPhone }: { mode: PayeeMode; initialPhone?: string }) {
  if (mode === "bank") return <BankTransfer />;
  return <PayAnyone initialPhone={initialPhone} />;
}
