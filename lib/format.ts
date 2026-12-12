const inrFull = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** ₹1,25,000.00 */
export function formatINR(n: number): string {
  return inrFull.format(n);
}

/** ₹1,25,000 or ₹386.50 */
export function formatAmount(n: number): string {
  if (Number.isInteger(n)) return inrCompact.format(n);
  return inrFull.format(n);
}

/** 1,25,000 (no symbol) */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

export function maskAccount(acc: string): string {
  return "XXXX" + acc.slice(-4);
}

export function shortAccount(acc: string): string {
  return "•• " + acc.slice(-4);
}

/** Name of the UPI app behind a handle, from its suffix (e.g. "user@okicici" → "Google Pay"). */
export function upiApp(upi?: string): string {
  const h = upi?.split("@")[1]?.toLowerCase() ?? "";
  if (/^ok|googlepay|gpay/.test(h)) return "Google Pay";
  if (/^(pt|paytm)/.test(h)) return "Paytm";
  if (/^(ybl|ibl|axl)$|phonepe/.test(h)) return "PhonePe";
  if (/^(apl|yapl)$|amazon/.test(h)) return "Amazon Pay";
  if (/^(fam|jupiteraxis|naviaxis|slc|superyes|cred|timecosmos|rmhdfc)/.test(h)) return "UPI";
  return "UPI";
}

/** Mask a UPI handle keeping the suffix: "9876543210@okicici" → "••••hari@okicici". */
export function maskUpi(upi?: string): string {
  if (!upi) return "";
  const [name, suffix] = upi.split("@");
  if (!suffix) return upi;
  const tail = name.slice(-4);
  return `••••${tail}@${suffix}`;
}

export function formatPhone(p?: string): string {
  if (!p) return "";
  const d = p.replace(/\D/g, "").slice(-10);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)}, ${formatTime(iso)}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function formatDayLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const yest = new Date();
  yest.setDate(now.getDate() - 1);
  if (isSameDay(d, now)) return "Today";
  if (isSameDay(d, yest)) return "Yesterday";
  return formatDate(iso);
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  if (isSameDay(d, now)) return formatTime(iso);
  const opts: Intl.DateTimeFormatOptions =
    d.getFullYear() === now.getFullYear()
      ? { day: "numeric", month: "short" }
      : { day: "numeric", month: "short", year: "numeric" };
  return d.toLocaleDateString("en-IN", opts);
}

export function monthKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

/** Clean user input into a valid amount string: digits, one dot, max 2 decimals, max 6 integer digits. */
export function sanitizeAmountInput(raw: string): string {
  let v = raw.replace(/[^\d.]/g, "");
  const firstDot = v.indexOf(".");
  if (firstDot !== -1) {
    v = v.slice(0, firstDot + 1) + v.slice(firstDot + 1).replace(/\./g, "");
    const [i, f] = v.split(".");
    v = i.slice(0, 6) + "." + f.slice(0, 2);
  } else {
    v = v.slice(0, 6);
  }
  if (v.startsWith(".")) v = "0" + v;
  v = v.replace(/^0+(?=\d)/, "");
  return v;
}
