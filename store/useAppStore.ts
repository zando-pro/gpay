"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AppNotification,
  BankAccount,
  Contact,
  ContactKind,
  Language,
  MoneyRequest,
  ScratchCard,
  Settings,
  Transaction,
  TxnKind,
  User,
} from "@/types";
import { getBank } from "@/data/banks";
import { SEED_CONTACTS } from "@/data/contacts";
import { SEED_MERCHANTS } from "@/data/merchants";
import { buildSeed } from "@/data/seed";
import { hashPin } from "@/lib/hash";
import { randomDigits, txnId, uid, upiRef } from "@/lib/ids";
import { colorFor } from "@/lib/utils";
import { upiIdFromName } from "@/lib/upi";
import { BRAND, DEFAULT_PROFILE } from "@/lib/brand";
import { formatAmount } from "@/lib/format";
import { bannerReceived, bannerInfo } from "@/lib/notify";

export const UPI_LIMIT = 100_000;
export const MAX_PIN_ATTEMPTS = 3;
export const STARTING_BALANCE = 1_00_00_000;

/** ₹1 crore. Fallback balance for any linked bank without a fixed amount. */
export function lakhBalance(): number {
  return STARTING_BALANCE;
}

/** Fixed starting balances for the default linked banks. */
const DEFAULT_BALANCES: Record<string, number> = { hdfc: 5_98_632, hsbc: 5_36_74_382 };
export function defaultBalanceFor(bankId: string): number {
  return DEFAULT_BALANCES[bankId] ?? STARTING_BALANCE;
}
export const SCRATCH_CARD_MIN_AMOUNT = 100;

export interface PaymentIntent {
  amount: number;
  accountId: string;
  note?: string;
  kind: TxnKind;
  category?: string;
  payee: { contactId?: string; name: string; upiId: string };
  toAccountId?: string;
  meta?: Record<string, string>;
  requestId?: string;
}

export interface PaymentResult {
  txn: Transaction;
  cardEarned?: ScratchCard;
}

export type PinCheck = { ok: true } | { ok: false; reason: "wrong" | "locked"; attemptsLeft: number };

export interface NewContactInput {
  name: string;
  upiId: string;
  phone?: string;
  kind?: ContactKind;
  accountNumber?: string;
  ifsc?: string;
  category?: string;
}

interface DataState {
  onboarded: boolean;
  user: User | null;
  accounts: BankAccount[];
  contacts: Contact[];
  transactions: Transaction[];
  requests: MoneyRequest[];
  scratchCards: ScratchCard[];
  notifications: AppNotification[];
  settings: Settings;
}

interface Actions {
  completeOnboarding: (input: { name: string; phone: string; bankId: string; pin: string; pinLength: 4 | 6; accountNumber?: string; extraBankIds?: string[] }) => void;
  /** Creates the ready-made UPI profile so the app opens straight on Home. */
  setupDefaultProfile: () => void;
  signOut: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setLanguage: (lang: Language) => void;

  addAccount: (bankId: string, pin: string, pinLength: 4 | 6, accountNumber?: string) => BankAccount;
  removeAccount: (id: string) => boolean;
  setPrimary: (id: string) => void;
  verifyPin: (accountId: string, pin: string) => PinCheck;
  changePin: (accountId: string, oldPin: string, newPin: string, newLength: 4 | 6) => PinCheck;
  resetPin: (accountId: string, newPin: string, newLength: 4 | 6) => void;

  addOrGetContact: (input: NewContactInput) => Contact;

  pay: (intent: PaymentIntent) => PaymentResult;
  recordFailedPayment: (intent: PaymentIntent, reason: string) => Transaction;

  createRequest: (contactId: string, amount: number, note?: string) => MoneyRequest;
  declineRequest: (id: string) => void;
  cancelRequest: (id: string) => void;

  scratchCard: (id: string) => number;

  simulateIncomingPayment: () => Transaction | null;
  markNotificationsRead: () => void;
  clearNotifications: () => void;
  clearHistory: () => void;
}

export type AppState = DataState & Actions;

const DEFAULT_SETTINGS: Settings = {
  theme: "dark",
  language: "en",
  notifications: true,
  simulateIncoming: false,
  discoverable: true,
  personalisation: true,
  paymentsDisabled: true,
};

/** Avatar colour for the account holder (Material blue). */
const USER_COLOR = "#0B57D0";

const INITIAL_DATA: Omit<DataState, "settings"> = {
  onboarded: false,
  user: null,
  accounts: [],
  contacts: [],
  transactions: [],
  requests: [],
  scratchCards: [],
  notifications: [],
};

function makeAccount(bankId: string, pin: string, pinLength: 4 | 6, balance: number, isPrimary: boolean, accountNumber?: string): BankAccount {
  const bank = getBank(bankId);
  const id = uid("acc");
  return {
    id,
    bankId,
    accountNumber: accountNumber ?? String(1 + Math.floor(Math.random() * 9)) + randomDigits(11),
    ifsc: `${bank.ifscPrefix}0${randomDigits(6)}`,
    type: "Savings",
    balance,
    isPrimary,
    pinHash: hashPin(pin, id),
    pinLength,
    failedAttempts: 0,
    locked: false,
    linkedAt: new Date().toISOString(),
  };
}

function rollCashback(): number {
  const r = Math.random();
  if (r < 0.3) return 0;
  if (r < 0.85) return 5 + Math.floor(Math.random() * 46);
  return 51 + Math.floor(Math.random() * 100);
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const primary = () => {
        const { accounts } = get();
        return accounts.find((a) => a.isPrimary) ?? accounts[0];
      };

      const notify = (n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
        const item: AppNotification = { ...n, id: uid("ntf"), createdAt: new Date().toISOString(), read: false };
        set((s) => ({ notifications: [item, ...s.notifications].slice(0, 100) }));
      };

      const updateAccount = (id: string, patch: Partial<BankAccount>) =>
        set((s) => ({ accounts: s.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));

      /** Credits the primary account with money "received" from a contact. */
      const receive = (contact: Contact, amount: number, note: string | undefined, requestId?: string): Transaction | null => {
        const acc = primary();
        if (!acc) return null;
        const txn: Transaction = {
          id: txnId(),
          upiRef: upiRef(),
          direction: "received",
          kind: contact.kind === "merchant" ? "merchant" : "p2p",
          status: "success",
          amount,
          contactId: contact.id,
          counterpartyName: contact.name,
          counterpartyUpi: contact.upiId,
          note,
          accountId: acc.id,
          createdAt: new Date().toISOString(),
          requestId,
        };
        set((s) => ({
          transactions: [txn, ...s.transactions],
          accounts: s.accounts.map((a) => (a.id === acc.id ? { ...a, balance: round2(a.balance + amount) } : a)),
          contacts: s.contacts.map((c) => (c.id === contact.id ? { ...c, lastPaidAt: txn.createdAt } : c)),
        }));
        notify({
          kind: "payment",
          title: `You received ${formatAmount(amount)}`,
          body: `From ${contact.name}${note ? ` · ${note}` : ""}`,
          href: `/receipt/${txn.id}`,
        });
        if (get().settings.notifications) bannerReceived(contact.name, amount);
        return txn;
      };

      return {
        ...INITIAL_DATA,
        settings: DEFAULT_SETTINGS,

        completeOnboarding: ({ name, phone, bankId, pin, pinLength, accountNumber, extraBankIds = [] }) => {
          const account = makeAccount(bankId, pin, pinLength, defaultBalanceFor(bankId), true, accountNumber);
          const extras = extraBankIds
            .filter((id) => id !== bankId)
            .map((id) => makeAccount(id, pin, pinLength, defaultBalanceFor(id), false));
          const seed = buildSeed(Date.now(), account.id, SEED_CONTACTS, SEED_MERCHANTS);
          // Spread the seeded history across the linked accounts so each bank has transactions.
          const linked = [account, ...extras];
          const transactions = seed.transactions.map((tx, i) => (tx.toAccountId ? tx : { ...tx, accountId: linked[i % linked.length].id }));
          const bank = getBank(bankId);
          const user: User = {
            name: name.trim(),
            phone,
            upiId: upiIdFromName(name, BRAND.upiHandle),
            color: USER_COLOR,
            createdAt: new Date().toISOString(),
          };
          seed.notifications[0] = {
            ...seed.notifications[0],
            body: `Your ${bank.name} account is linked and ready for UPI payments.`,
          };
          set({
            onboarded: true,
            user,
            accounts: [account, ...extras],
            contacts: seed.contacts,
            transactions,
            requests: seed.requests,
            scratchCards: seed.scratchCards,
            notifications: seed.notifications,
          });
        },

        setupDefaultProfile: () => {
          if (get().onboarded) return;
          get().completeOnboarding({ ...DEFAULT_PROFILE });
        },

        signOut: () => {
          pendingTimers.forEach((t) => clearTimeout(t));
          pendingTimers.clear();
          const { theme, language } = get().settings;
          set({ ...INITIAL_DATA, settings: { ...DEFAULT_SETTINGS, theme, language } });
        },

        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        setLanguage: (language) => set((s) => ({ settings: { ...s.settings, language } })),

        addAccount: (bankId, pin, pinLength, accountNumber) => {
          const hasAccounts = get().accounts.length > 0;
          const account = makeAccount(bankId, pin, pinLength, lakhBalance(), !hasAccounts, accountNumber);
          set((s) => ({ accounts: [...s.accounts, account] }));
          notify({
            kind: "system",
            title: "Bank account added",
            body: `${getBank(bankId).name} ${account.accountNumber.slice(-4)} is now linked for UPI payments.`,
            href: "/profile/banks",
          });
          return account;
        },

        removeAccount: (id) => {
          const { accounts } = get();
          if (accounts.length <= 1) return false;
          const remaining = accounts.filter((a) => a.id !== id);
          if (!remaining.some((a) => a.isPrimary)) remaining[0] = { ...remaining[0], isPrimary: true };
          set({ accounts: remaining });
          return true;
        },

        setPrimary: (id) => set((s) => ({ accounts: s.accounts.map((a) => ({ ...a, isPrimary: a.id === id })) })),

        verifyPin: (accountId, pin) => {
          const acc = get().accounts.find((a) => a.id === accountId);
          if (!acc || acc.locked) return { ok: false, reason: "locked", attemptsLeft: 0 };
          if (hashPin(pin, acc.id) === acc.pinHash) {
            if (acc.failedAttempts) updateAccount(acc.id, { failedAttempts: 0 });
            return { ok: true };
          }
          const failed = acc.failedAttempts + 1;
          const locked = failed >= MAX_PIN_ATTEMPTS;
          updateAccount(acc.id, { failedAttempts: failed, locked });
          if (locked) {
            notify({
              kind: "system",
              title: "UPI PIN locked",
              body: `Too many incorrect attempts on ${getBank(acc.bankId).name}. Reset your UPI PIN to continue.`,
              href: "/profile/pin?mode=forgot",
            });
          }
          return { ok: false, reason: locked ? "locked" : "wrong", attemptsLeft: Math.max(0, MAX_PIN_ATTEMPTS - failed) };
        },

        changePin: (accountId, oldPin, newPin, newLength) => {
          const check = get().verifyPin(accountId, oldPin);
          if (check.ok) updateAccount(accountId, { pinHash: hashPin(newPin, accountId), pinLength: newLength });
          return check;
        },

        resetPin: (accountId, newPin, newLength) =>
          updateAccount(accountId, {
            pinHash: hashPin(newPin, accountId),
            pinLength: newLength,
            failedAttempts: 0,
            locked: false,
          }),

        addOrGetContact: (input) => {
          const upi = input.upiId.trim().toLowerCase();
          const phone = input.phone?.replace(/\D/g, "").slice(-10);
          const existing = get().contacts.find(
            (c) => c.upiId.toLowerCase() === upi || (phone && c.phone === phone)
          );
          if (existing) return existing;
          const contact: Contact = {
            id: uid("ct"),
            name: input.name.trim() || upi,
            upiId: input.upiId.trim(),
            phone,
            kind: input.kind ?? "person",
            accountNumber: input.accountNumber,
            ifsc: input.ifsc,
            category: input.category,
            color: colorFor(input.name || upi),
            verified: false,
          };
          set((s) => ({ contacts: [...s.contacts, contact] }));
          return contact;
        },

        pay: (intent) => {
          const acc = get().accounts.find((a) => a.id === intent.accountId);
          const amount = round2(intent.amount);
          let failureReason: string | undefined;
          if (!acc) failureReason = "Bank account not found";
          else if (amount > UPI_LIMIT) failureReason = "Declined: exceeds the ₹1,00,000 per-transaction UPI limit";
          else if (intent.payee.upiId.toLowerCase().startsWith("decline@"))
            failureReason = "Payment declined by the recipient's bank";
          else if (acc.balance < amount) failureReason = "Insufficient balance in your bank account";

          const createdAt = new Date().toISOString();
          const txn: Transaction = {
            id: txnId(),
            upiRef: upiRef(),
            direction: "sent",
            kind: intent.kind,
            status: failureReason ? "failed" : "success",
            amount,
            contactId: intent.payee.contactId,
            counterpartyName: intent.payee.name,
            counterpartyUpi: intent.payee.upiId,
            note: intent.note?.trim() || undefined,
            accountId: intent.accountId,
            toAccountId: intent.toAccountId,
            createdAt,
            failureReason,
            category: intent.category,
            meta: intent.meta,
            requestId: intent.requestId,
          };

          let cardEarned: ScratchCard | undefined;
          if (!failureReason && amount >= SCRATCH_CARD_MIN_AMOUNT && intent.kind !== "self") {
            cardEarned = {
              id: uid("sc"),
              amount: rollCashback(),
              scratched: false,
              createdAt,
              source: `Payment to ${intent.payee.name}`,
            };
          }

          set((s) => ({
            transactions: [txn, ...s.transactions],
            accounts: failureReason
              ? s.accounts
              : s.accounts.map((a) => {
                  if (a.id === intent.accountId) return { ...a, balance: round2(a.balance - amount) };
                  if (intent.toAccountId && a.id === intent.toAccountId) return { ...a, balance: round2(a.balance + amount) };
                  return a;
                }),
            contacts: intent.payee.contactId
              ? s.contacts.map((c) => (c.id === intent.payee.contactId ? { ...c, lastPaidAt: createdAt } : c))
              : s.contacts,
            requests:
              !failureReason && intent.requestId
                ? s.requests.map((r) =>
                    r.id === intent.requestId ? { ...r, status: "paid" as const, resolvedAt: createdAt, txnId: txn.id } : r
                  )
                : s.requests,
            scratchCards: cardEarned ? [cardEarned, ...s.scratchCards] : s.scratchCards,
          }));

          notify(
            failureReason
              ? { kind: "payment", title: `Payment of ${formatAmount(amount)} failed`, body: failureReason, href: `/receipt/${txn.id}` }
              : {
                  kind: "payment",
                  title: `Paid ${formatAmount(amount)} to ${intent.payee.name}`,
                  body: `UPI Ref ${txn.upiRef}`,
                  href: `/receipt/${txn.id}`,
                }
          );
          return { txn, cardEarned };
        },

        recordFailedPayment: (intent, reason) => {
          const txn: Transaction = {
            id: txnId(),
            upiRef: upiRef(),
            direction: "sent",
            kind: intent.kind,
            status: "failed",
            amount: round2(intent.amount),
            contactId: intent.payee.contactId,
            counterpartyName: intent.payee.name,
            counterpartyUpi: intent.payee.upiId,
            note: intent.note?.trim() || undefined,
            accountId: intent.accountId,
            toAccountId: intent.toAccountId,
            createdAt: new Date().toISOString(),
            failureReason: reason,
            category: intent.category,
            meta: intent.meta,
          };
          set((s) => ({ transactions: [txn, ...s.transactions] }));
          return txn;
        },

        createRequest: (contactId, amount, note) => {
          const req: MoneyRequest = {
            id: uid("req"),
            direction: "outgoing",
            contactId,
            amount: round2(amount),
            note: note?.trim() || undefined,
            status: "pending",
            createdAt: new Date().toISOString(),
          };
          set((s) => ({ requests: [req, ...s.requests] }));

          // Simulate the recipient responding (they see "Pay / Decline" on their side).
          const timer = setTimeout(() => {
            pendingTimers.delete(req.id);
            const current = get().requests.find((r) => r.id === req.id);
            const contact = get().contacts.find((c) => c.id === contactId);
            if (!current || current.status !== "pending" || !contact) return;
            if (Math.random() < 0.75) {
              const txn = receive(contact, req.amount, req.note, req.id);
              set((s) => ({
                requests: s.requests.map((r) =>
                  r.id === req.id ? { ...r, status: "paid" as const, resolvedAt: new Date().toISOString(), txnId: txn?.id } : r
                ),
              }));
            } else {
              set((s) => ({
                requests: s.requests.map((r) =>
                  r.id === req.id ? { ...r, status: "declined" as const, resolvedAt: new Date().toISOString() } : r
                ),
              }));
              notify({
                kind: "request",
                title: `${contact.name} declined your request`,
                body: `Request for ${formatAmount(req.amount)}`,
                href: `/chat/${contact.id}`,
              });
              if (get().settings.notifications) bannerInfo(`${contact.name} declined your request for ${formatAmount(req.amount)}`);
            }
          }, 9000);
          pendingTimers.set(req.id, timer);
          return req;
        },

        declineRequest: (id) =>
          set((s) => ({
            requests: s.requests.map((r) =>
              r.id === id ? { ...r, status: "declined" as const, resolvedAt: new Date().toISOString() } : r
            ),
          })),

        cancelRequest: (id) => {
          const t = pendingTimers.get(id);
          if (t) clearTimeout(t);
          pendingTimers.delete(id);
          set((s) => ({
            requests: s.requests.map((r) =>
              r.id === id ? { ...r, status: "cancelled" as const, resolvedAt: new Date().toISOString() } : r
            ),
          }));
        },

        scratchCard: (id) => {
          const card = get().scratchCards.find((c) => c.id === id);
          if (!card || card.scratched) return card?.amount ?? 0;
          const now = new Date().toISOString();
          set((s) => ({
            scratchCards: s.scratchCards.map((c) => (c.id === id ? { ...c, scratched: true, scratchedAt: now } : c)),
          }));
          const acc = primary();
          if (card.amount > 0 && acc) {
            const txn: Transaction = {
              id: txnId(),
              upiRef: upiRef(),
              direction: "received",
              kind: "cashback",
              status: "success",
              amount: card.amount,
              counterpartyName: BRAND.rewardsName,
              counterpartyUpi: `rewards@${BRAND.upiHandle}`,
              note: "Scratch card cashback",
              accountId: acc.id,
              createdAt: now,
            };
            set((s) => ({
              transactions: [txn, ...s.transactions],
              accounts: s.accounts.map((a) => (a.id === acc.id ? { ...a, balance: round2(a.balance + card.amount) } : a)),
            }));
            notify({
              kind: "reward",
              title: `${formatAmount(card.amount)} cashback won!`,
              body: `Credited to ${getBank(acc.bankId).name} ${acc.accountNumber.slice(-4)}`,
              href: "/rewards",
            });
          }
          return card.amount;
        },

        simulateIncomingPayment: () => {
          const people = get().contacts.filter((c) => c.kind === "person");
          if (!people.length) return null;
          const contact = people[Math.floor(Math.random() * people.length)];
          const amounts = [50, 100, 150, 200, 250, 300, 500, 750, 1000, 1500, 2000];
          const notes = ["Thanks!", "For lunch", "Returning the money", "Cab share", "Gift 🎉", undefined];
          const amount = amounts[Math.floor(Math.random() * amounts.length)];
          const note = notes[Math.floor(Math.random() * notes.length)];
          return receive(contact, amount, note);
        },

        markNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
        clearNotifications: () => set({ notifications: [] }),
        clearHistory: () => set({ transactions: [] }),
      };
    },
    {
      name: "zop-store",
      version: 11,
      storage: createJSONStorage(() => localStorage),
      // v3/v4 changed the default profile and linked banks and switched to the dark kit look; start fresh, keep language/toggles.
      // v6 puts every linked bank at ₹30 lakh + thousands; v7 turns "Disable payments" on. v8 moves UPI handles from @zo* to @ok*. Everything else is kept.
      migrate: (persisted, version) => {
        const prev = (persisted ?? {}) as Partial<DataState>;
        if (version < 5)
          return { ...INITIAL_DATA, settings: { ...DEFAULT_SETTINGS, ...(prev.settings ?? {}), theme: "dark", paymentsDisabled: true } } as unknown as AppState;
        let next = prev;
        if (version < 6 && next.accounts) next = { ...next, accounts: next.accounts.map((a) => ({ ...a, balance: lakhBalance() })) };
        if (version < 7) next = { ...next, settings: { ...DEFAULT_SETTINGS, ...(next.settings ?? {}), paymentsDisabled: true } };
        if (version < 8) {
          const fix = (s: string) => s.replace(/@zo/g, "@ok");
          next = {
            ...next,
            user: next.user ? { ...next.user, upiId: fix(next.user.upiId) } : next.user,
            contacts: next.contacts?.map((c) => ({ ...c, upiId: fix(c.upiId) })),
            transactions: next.transactions?.map((t) => ({ ...t, counterpartyUpi: fix(t.counterpartyUpi) })),
          };
        }
        if (version < 9) {
          // Keep only HDFC + HSBC.
          const mk = (bankId: string, primary: boolean) =>
            makeAccount(bankId, DEFAULT_PROFILE.pin, DEFAULT_PROFILE.pinLength, defaultBalanceFor(bankId), primary);
          next = { ...next, accounts: [mk("hdfc", true), mk("hsbc", false)] };
        }
        if (version < 10) {
          next = { ...next, accounts: (next.accounts ?? []).map((a) => ({ ...a, balance: defaultBalanceFor(a.bankId) })) };
        }
        if (version < 11) {
          // Re-apply fixed balances and spread the history across both linked accounts.
          const accs = next.accounts ?? [];
          next = {
            ...next,
            accounts: accs.map((a) => ({ ...a, balance: defaultBalanceFor(a.bankId) })),
            transactions: (next.transactions ?? []).map((t, i) =>
              t.toAccountId || accs.length === 0 ? t : { ...t, accountId: accs[i % accs.length].id }
            ),
          };
        }
        return next as unknown as AppState;
      },
    }
  )
);

/* ---------- selectors / helpers ---------- */

/** Hint text for the PIN pad while an account still uses the built-in UPI PIN. */
export function defaultPinHint(account?: BankAccount): string | undefined {
  if (!account || account.locked) return undefined;
  return hashPin(DEFAULT_PROFILE.pin, account.id) === account.pinHash ? `Default UPI PIN: ${DEFAULT_PROFILE.pin}` : undefined;
}

export function usePrimaryAccount(): BankAccount | undefined {
  return useAppStore((s) => s.accounts.find((a) => a.isPrimary) ?? s.accounts[0]);
}

export function useAccount(id?: string): BankAccount | undefined {
  return useAppStore((s) => (id ? s.accounts.find((a) => a.id === id) : undefined));
}

export function useContact(id?: string): Contact | undefined {
  return useAppStore((s) => (id ? s.contacts.find((c) => c.id === id) : undefined));
}
