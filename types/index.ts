export type Language = "en" | "ta" | "hi";
export type ThemeMode = "light" | "dark" | "system";

export interface User {
  name: string;
  phone: string;
  upiId: string;
  color: string;
  createdAt: string;
}

export interface Bank {
  id: string;
  name: string;
  short: string;
  color: string;
  ifscPrefix: string;
  /** Square logo image under /public (falls back to the monogram if missing). */
  logo?: string;
}

export interface BankAccount {
  id: string;
  bankId: string;
  accountNumber: string;
  ifsc: string;
  type: "Savings" | "Current";
  balance: number;
  isPrimary: boolean;
  pinHash: string;
  pinLength: 4 | 6;
  failedAttempts: number;
  locked: boolean;
  linkedAt: string;
}

export type ContactKind = "person" | "merchant";

export interface Contact {
  id: string;
  name: string;
  phone?: string;
  upiId: string;
  color: string;
  kind: ContactKind;
  category?: string;
  verified?: boolean;
  accountNumber?: string;
  ifsc?: string;
  lastPaidAt?: string;
}

export type TxnDirection = "sent" | "received";
export type TxnStatus = "success" | "failed" | "pending";
export type TxnKind = "p2p" | "merchant" | "bill" | "recharge" | "self" | "cashback";

export interface Transaction {
  id: string;
  upiRef: string;
  direction: TxnDirection;
  kind: TxnKind;
  status: TxnStatus;
  amount: number;
  contactId?: string;
  counterpartyName: string;
  counterpartyUpi: string;
  note?: string;
  accountId: string;
  toAccountId?: string;
  createdAt: string;
  failureReason?: string;
  category?: string;
  meta?: Record<string, string>;
  requestId?: string;
}

export type RequestStatus = "pending" | "paid" | "declined" | "cancelled";

export interface MoneyRequest {
  id: string;
  direction: "incoming" | "outgoing";
  contactId: string;
  amount: number;
  note?: string;
  status: RequestStatus;
  createdAt: string;
  resolvedAt?: string;
  txnId?: string;
}

export interface ScratchCard {
  id: string;
  amount: number;
  scratched: boolean;
  createdAt: string;
  source: string;
  scratchedAt?: string;
}

export interface AppNotification {
  id: string;
  kind: "payment" | "request" | "reward" | "system";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
}

export interface Settings {
  theme: ThemeMode;
  language: Language;
  notifications: boolean;
  simulateIncoming: boolean;
  discoverable: boolean;
  personalisation: boolean;
  /** When on, every payment fails with "This account is blocked by the bank". Off by default. */
  paymentsDisabled: boolean;
}
