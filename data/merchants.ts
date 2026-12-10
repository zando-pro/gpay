import type { Contact } from "@/types";
import { colorFor } from "@/lib/utils";

type Seed = Pick<Contact, "id" | "name" | "upiId" | "category">;

/** Fictional local businesses, named the way shop VPAs usually appear in UPI apps. */
const MERCHANTS: Seed[] = [
  { id: "m01", name: "ANNAPOORNA TIFFIN CENTRE", upiId: "annapoorna.tiffin@zobiz", category: "Restaurant" },
  { id: "m02", name: "AMMA SUPERMARKET", upiId: "amma.supermarket@zobiz", category: "Groceries" },
  { id: "m03", name: "GANESH MEDICALS", upiId: "ganesh.medicals@zobiz", category: "Pharmacy" },
  { id: "m04", name: "KUMARAN AUTO FUELS", upiId: "kumaranfuels@zobiz", category: "Fuel" },
  { id: "m05", name: "THANGAM BAKERY", upiId: "thangam.bakery@zobiz", category: "Bakery" },
  { id: "m06", name: "MUTHU VEGETABLES", upiId: "muthu.veg@zobiz", category: "Vegetables" },
  { id: "m07", name: "KANNAN TEA STALL", upiId: "kannan.tea@zobiz", category: "Cafe" },
  { id: "m08", name: "SRI MURUGAN STORES", upiId: "srimurugan.stores@zobiz", category: "Groceries" },
  { id: "m09", name: "VELAN ELECTRONICS", upiId: "velan.electronics@zobiz", category: "Electronics" },
  { id: "m10", name: "SELVAM FRUIT STALL", upiId: "selvam.fruits@zobiz", category: "Fruits" },
];

export const SEED_MERCHANTS: Contact[] = MERCHANTS.map((m) => ({
  ...m,
  kind: "merchant",
  verified: true,
  color: colorFor(m.name),
}));
