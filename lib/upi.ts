export interface UpiPayload {
  /** payee address (VPA) */
  pa: string;
  /** payee name */
  pn?: string;
  /** amount */
  am?: string;
  /** transaction note */
  tn?: string;
  /** currency */
  cu?: string;
  /** merchant category code (present on merchant QRs) */
  mc?: string;
}

export const VPA_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9.\-]{1,64}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;

export function isVpa(v: string): boolean {
  return VPA_REGEX.test(v.trim());
}

/** Parse a scanned QR payload: either a full upi://pay URI or a bare UPI ID. */
export function parseUpi(text: string): UpiPayload | null {
  const raw = text.trim();
  if (isVpa(raw)) return { pa: raw };
  if (!/^upi:\/\/pay\?/i.test(raw)) return null;
  const params = new URLSearchParams(raw.slice(raw.indexOf("?") + 1));
  const pa = params.get("pa")?.trim();
  if (!pa || !isVpa(pa)) return null;
  const amRaw = params.get("am");
  const amNum = amRaw ? Number(amRaw) : NaN;
  return {
    pa,
    pn: params.get("pn")?.trim() || undefined,
    am: Number.isFinite(amNum) && amNum > 0 ? String(amNum) : undefined,
    tn: params.get("tn")?.trim() || undefined,
    cu: params.get("cu") || undefined,
    mc: params.get("mc") || undefined,
  };
}

export function buildUpiUri(p: UpiPayload): string {
  const params = new URLSearchParams();
  params.set("pa", p.pa);
  if (p.pn) params.set("pn", p.pn);
  if (p.am) params.set("am", p.am);
  if (p.tn) params.set("tn", p.tn);
  if (p.mc) params.set("mc", p.mc);
  params.set("cu", p.cu ?? "INR");
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}

/** "ravi.kumar99@zosbi" -> "Ravi Kumar" */
export function nameFromVpa(vpa: string): string {
  const handle = vpa.split("@")[0] ?? vpa;
  const words = handle
    .replace(/\d+/g, " ")
    .split(/[._\-\s]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
  return words.length ? words.join(" ") : vpa;
}

export function upiIdFromName(name: string, handle: string): string {
  const first = name.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z0-9]/g, "") || "user";
  return `${first}@${handle}`;
}
