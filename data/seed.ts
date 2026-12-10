import type { AppNotification, Contact, MoneyRequest, ScratchCard, Transaction } from "@/types";
import { mulberry32, txnId, upiRef, type Rng } from "@/lib/ids";
import { BRAND } from "@/lib/brand";

const DAY = 86_400_000;

const P2P_NOTES = [
  "Dinner 🍛",
  "Movie tickets",
  "Rent share",
  "Auto fare",
  "Groceries",
  "Birthday gift 🎁",
  "Petrol",
  "Coffee ☕",
  "Trip expenses",
  "Lunch split",
  "Cab to airport",
  "Gym fees",
  "",
  "",
];
const P2P_AMOUNTS = [50, 100, 120, 150, 200, 250, 300, 350, 450, 500, 750, 800, 1000, 1200, 1500, 2000, 2500, 3000];
const MERCHANT_AMOUNTS = [2, 10, 15, 20, 25, 30, 40, 60, 85, 120, 150, 260, 340, 560, 899];
const BILLS = [
  { name: "Tamil Nadu Power Distribution (TNPDCL)", upi: "tnpdcl@zobillpay", kind: "bill" as const, category: "electricity", amounts: [742.5, 1186, 963.25] },
  { name: "Jio Prepaid", upi: "jio.prepaid@zobillpay", kind: "recharge" as const, category: "mobile", amounts: [199, 299, 479] },
  { name: "Tata Play", upi: "tataplay@zobillpay", kind: "bill" as const, category: "dth", amounts: [350, 420] },
];
const FAIL_REASONS = [
  "Incorrect UPI PIN entered",
  "Bank server is temporarily unavailable. Please retry.",
  "Payment declined by the recipient's bank",
];

function pick<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export interface SeedResult {
  contacts: Contact[];
  transactions: Transaction[];
  requests: MoneyRequest[];
  scratchCards: ScratchCard[];
  notifications: AppNotification[];
}

/**
 * Builds a realistic history: 42 transactions over the last ~3 months
 * (including some failed ones), scratch cards and notifications.
 */
export function buildSeed(now: number, accountId: string, people: Contact[], merchants: Contact[]): SeedResult {
  const rng = mulberry32(20261210);
  const txns: Transaction[] = [];

  for (let i = 0; i < 42; i++) {
    const daysAgo = i < 4 ? i + 1 : 1 + Math.floor(rng() * 88);
    const d = new Date(now - daysAgo * DAY);
    d.setHours(8 + Math.floor(rng() * 14), Math.floor(rng() * 60), Math.floor(rng() * 60), 0);
    const createdAt = d.toISOString();
    const roll = rng();
    // Bias towards the first few contacts so their chats feel lived-in.
    const person = people[Math.floor(rng() * rng() * people.length)];
    const base = { id: txnId(rng), upiRef: upiRef(rng), accountId, createdAt };

    if (roll < 0.3) {
      txns.push({
        ...base,
        direction: "sent",
        kind: "p2p",
        status: "success",
        amount: pick(rng, P2P_AMOUNTS),
        contactId: person.id,
        counterpartyName: person.name,
        counterpartyUpi: person.upiId,
        note: pick(rng, P2P_NOTES) || undefined,
      });
    } else if (roll < 0.48) {
      txns.push({
        ...base,
        direction: "received",
        kind: "p2p",
        status: "success",
        amount: pick(rng, P2P_AMOUNTS),
        contactId: person.id,
        counterpartyName: person.name,
        counterpartyUpi: person.upiId,
        note: pick(rng, P2P_NOTES) || undefined,
      });
    } else if (roll < 0.76) {
      const m = pick(rng, merchants);
      txns.push({
        ...base,
        direction: "sent",
        kind: "merchant",
        status: "success",
        amount: pick(rng, MERCHANT_AMOUNTS),
        contactId: m.id,
        counterpartyName: m.name,
        counterpartyUpi: m.upiId,
        category: m.category,
      });
    } else if (roll < 0.84) {
      const b = pick(rng, BILLS);
      txns.push({
        ...base,
        direction: "sent",
        kind: b.kind,
        status: "success",
        amount: pick(rng, b.amounts),
        counterpartyName: b.name,
        counterpartyUpi: b.upi,
        category: b.category,
        note: b.kind === "recharge" ? "Prepaid recharge" : "Bill payment",
      });
    } else if (roll < 0.91) {
      const m = pick(rng, merchants);
      txns.push({
        ...base,
        direction: "sent",
        kind: "merchant",
        status: "failed",
        amount: pick(rng, MERCHANT_AMOUNTS),
        contactId: m.id,
        counterpartyName: m.name,
        counterpartyUpi: m.upiId,
        category: m.category,
        failureReason: pick(rng, FAIL_REASONS),
      });
    } else {
      txns.push({
        ...base,
        direction: "sent",
        kind: "p2p",
        status: "failed",
        amount: pick(rng, P2P_AMOUNTS),
        contactId: person.id,
        counterpartyName: person.name,
        counterpartyUpi: person.upiId,
        failureReason: pick(rng, FAIL_REASONS),
      });
    }
  }

  txns.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const lastPaid = new Map<string, string>();
  for (const t of txns) {
    if (t.contactId && !lastPaid.has(t.contactId)) lastPaid.set(t.contactId, t.createdAt);
  }
  const contacts = [...people, ...merchants].map((c) => ({ ...c, lastPaidAt: lastPaid.get(c.id) }));

  const iso = (msAgo: number) => new Date(now - msAgo).toISOString();
  const requests: MoneyRequest[] = [];

  const scratchCards: ScratchCard[] = [
    { id: "sc1", amount: 21, scratched: true, createdAt: iso(40 * DAY), scratchedAt: iso(40 * DAY), source: "Payment to Priya Sharma" },
    { id: "sc2", amount: 0, scratched: true, createdAt: iso(25 * DAY), scratchedAt: iso(25 * DAY), source: "Electricity bill" },
    { id: "sc3", amount: 54, scratched: true, createdAt: iso(12 * DAY), scratchedAt: iso(11 * DAY), source: "Mobile recharge" },
    { id: "sc4", amount: 10, scratched: false, createdAt: iso(6 * DAY), source: "Payment to FRESHMART SUPERMARKET" },
    { id: "sc5", amount: 0, scratched: false, createdAt: iso(4 * DAY), source: "Payment to Arjun Iyer" },
    { id: "sc6", amount: 35, scratched: false, createdAt: iso(3 * DAY), source: "Welcome reward" },
    { id: "sc7", amount: 101, scratched: false, createdAt: iso(2 * DAY), source: "Bill payment" },
    { id: "sc8", amount: 18, scratched: false, createdAt: iso(1 * DAY), source: "Payment to ROYAL BAKERY" },
  ];

  const notifications: AppNotification[] = [
    {
      id: "n_seed_1",
      kind: "system",
      title: `Welcome to ${BRAND.name} 🎉`,
      body: "Your bank account is linked and ready for UPI payments.",
      createdAt: iso(60_000),
      read: false,
      href: "/profile/banks",
    },
    {
      id: "n_seed_3",
      kind: "reward",
      title: "You have 5 scratch cards waiting",
      body: "Scratch them to win cashback",
      createdAt: iso(DAY),
      read: true,
      href: "/rewards",
    },
  ];

  return { contacts, transactions: txns, requests, scratchCards, notifications };
}
