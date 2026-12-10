import type { TKey } from "@/lib/i18n";

export type BillType = "mobile" | "electricity" | "dth" | "fastag" | "creditcard" | "rent";

export interface BillCategory {
  id: BillType;
  labelKey: TKey;
}

export const BILL_CATEGORIES: BillCategory[] = [
  { id: "mobile", labelKey: "mobileRecharge" },
  { id: "electricity", labelKey: "electricity" },
  { id: "dth", labelKey: "dth" },
  { id: "fastag", labelKey: "fastag" },
  { id: "creditcard", labelKey: "creditCard" },
  { id: "rent", labelKey: "rent" },
];

export function isBillType(v: string): v is BillType {
  return BILL_CATEGORIES.some((c) => c.id === v);
}

/* ---------------- Mobile recharge ---------------- */

export interface Operator {
  id: string;
  name: string;
  color: string;
  offset: number;
}

export const OPERATORS: Operator[] = [
  { id: "jio", name: "Jio Prepaid", color: "#0F3CC9", offset: 0 },
  { id: "airtel", name: "Airtel Prepaid", color: "#E40000", offset: 10 },
  { id: "vi", name: "Vi Prepaid", color: "#EE2737", offset: 20 },
  { id: "bsnl", name: "BSNL Prepaid", color: "#1B75BC", offset: -20 },
];

export const CIRCLES = [
  "Tamil Nadu",
  "Karnataka",
  "Kerala",
  "Mumbai",
  "Delhi NCR",
  "Maharashtra & Goa",
  "Andhra Pradesh",
  "West Bengal",
  "Gujarat",
  "UP East",
];

/** Mock operator auto-detection from the number prefix. */
export function detectOperator(num: string): { operator: Operator; circle: string } {
  const prefix = Number(num.slice(0, 4)) || 0;
  return {
    operator: OPERATORS[prefix % OPERATORS.length],
    circle: CIRCLES[Number(num.slice(4, 6) || "0") % CIRCLES.length],
  };
}

export type PlanTab = "Popular" | "Unlimited" | "Data" | "Talktime";

export interface Plan {
  id: string;
  price: number;
  validity: string;
  data: string;
  calls: string;
  sms?: string;
  tab: PlanTab;
  tag?: string;
}

const BASE_PLANS: Omit<Plan, "id">[] = [
  { price: 199, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Popular", tag: "Best seller" },
  { price: 299, validity: "28 days", data: "2 GB/day", calls: "Unlimited", sms: "100/day", tab: "Popular" },
  { price: 479, validity: "56 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Popular" },
  { price: 719, validity: "84 days", data: "2 GB/day", calls: "Unlimited", sms: "100/day", tab: "Popular", tag: "Value pack" },
  { price: 239, validity: "28 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Unlimited" },
  { price: 349, validity: "28 days", data: "2.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Unlimited" },
  { price: 666, validity: "84 days", data: "1.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Unlimited" },
  { price: 2999, validity: "365 days", data: "2.5 GB/day", calls: "Unlimited", sms: "100/day", tab: "Unlimited", tag: "Annual" },
  { price: 19, validity: "1 day", data: "1 GB", calls: "—", tab: "Data" },
  { price: 61, validity: "Existing plan", data: "6 GB", calls: "—", tab: "Data" },
  { price: 121, validity: "Existing plan", data: "12 GB", calls: "—", tab: "Data" },
  { price: 222, validity: "Existing plan", data: "50 GB", calls: "—", tab: "Data", tag: "Work from home" },
  { price: 10, validity: "Unlimited", data: "—", calls: "₹7.47 talktime", tab: "Talktime" },
  { price: 20, validity: "Unlimited", data: "—", calls: "₹14.95 talktime", tab: "Talktime" },
  { price: 100, validity: "Unlimited", data: "—", calls: "₹81.75 talktime", tab: "Talktime" },
];

export function plansFor(op: Operator): Plan[] {
  return BASE_PLANS.map((p, i) => ({
    ...p,
    id: `${op.id}-${i}`,
    price: p.price >= 199 ? Math.max(99, p.price + op.offset) : p.price,
  }));
}

/* ---------------- Billers ---------------- */

export interface BillerConfig {
  type: Exclude<BillType, "mobile" | "rent">;
  billers: string[];
  fieldLabel: string;
  placeholder: string;
  pattern: RegExp;
  hint: string;
  inputMode: "numeric" | "text";
  /** whether the user chooses the amount (FASTag/DTH) instead of paying a fixed bill */
  flexibleAmount: boolean;
}

export const BILLERS: Record<BillerConfig["type"], BillerConfig> = {
  electricity: {
    type: "electricity",
    billers: [
      "Tamil Nadu Power Distribution (TNPDCL)",
      "BESCOM – Bengaluru",
      "MSEDCL – Maharashtra",
      "Tata Power – Mumbai",
      "KSEB – Kerala",
      "BSES Rajdhani – Delhi",
    ],
    fieldLabel: "Consumer number",
    placeholder: "e.g. 0123456789",
    pattern: /^\d{8,12}$/,
    hint: "8–12 digits, printed on your electricity bill",
    inputMode: "numeric",
    flexibleAmount: false,
  },
  dth: {
    type: "dth",
    billers: ["Tata Play", "Airtel Digital TV", "Dish TV", "Sun Direct", "d2h"],
    fieldLabel: "Subscriber ID / Registered mobile",
    placeholder: "e.g. 1234567890",
    pattern: /^\d{10,11}$/,
    hint: "10–11 digits",
    inputMode: "numeric",
    flexibleAmount: true,
  },
  fastag: {
    type: "fastag",
    billers: ["HDFC Bank FASTag", "ICICI Bank FASTag", "Axis Bank FASTag", "Kotak FASTag", "IDFC FIRST FASTag"],
    fieldLabel: "Vehicle number",
    placeholder: "e.g. TN01AB1234",
    pattern: /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}$/,
    hint: "Enter without spaces, e.g. TN01AB1234",
    inputMode: "text",
    flexibleAmount: true,
  },
  creditcard: {
    type: "creditcard",
    billers: ["HDFC Bank Credit Card", "SBI Card", "ICICI Bank Credit Card", "Axis Bank Credit Card", "Kotak Credit Card"],
    fieldLabel: "Last 4 digits of card",
    placeholder: "e.g. 4321",
    pattern: /^\d{4}$/,
    hint: "We only need the last 4 digits",
    inputMode: "numeric",
    flexibleAmount: true,
  },
};

/** Deterministic mock bill amount from the account/consumer number. */
export function mockBillAmount(seed: string, min: number, max: number): number {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const rupees = min + (h % (max - min));
  const paise = (h >>> 8) % 100;
  return Math.round((rupees + paise / 100) * 100) / 100;
}
