import { BRAND } from "./brand";

export type Rng = () => number;

/** Small deterministic PRNG for seed data. */
export function mulberry32(seed: number): Rng {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** 12-digit UPI-style reference number (RRN). */
export function upiRef(rng: Rng = Math.random): string {
  let s = String(1 + Math.floor(rng() * 9));
  while (s.length < 12) s += Math.floor(rng() * 10);
  return s;
}

/** In-app transaction ID, e.g. ZOPA1B2C3D4E5F6G7 */
export function txnId(rng: Rng = Math.random): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  let s: string = BRAND.txnPrefix;
  for (let i = 0; i < 14; i++) s += chars[Math.floor(rng() * chars.length)];
  return s;
}

export function randomDigits(n: number, rng: Rng = Math.random): string {
  let s = "";
  for (let i = 0; i < n; i++) s += Math.floor(rng() * 10);
  return s;
}
