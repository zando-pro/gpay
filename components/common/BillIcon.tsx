import { CreditCard, Home, Lightbulb, Car, Smartphone, Tv, type LucideIcon } from "lucide-react";
import type { BillType } from "@/data/bills";

export const BILL_ICONS: Record<BillType, LucideIcon> = {
  mobile: Smartphone,
  electricity: Lightbulb,
  dth: Tv,
  fastag: Car,
  creditcard: CreditCard,
  rent: Home,
};

export const BILL_COLORS: Record<BillType, string> = {
  mobile: "bg-[#E8F0FE] text-[#1A73E8] dark:bg-[#1f2b3d] dark:text-[#8AB4F8]",
  electricity: "bg-[#FEF7E0] text-[#B06000] dark:bg-[#3a3120] dark:text-[#FDD663]",
  dth: "bg-[#F3E8FD] text-[#9334E6] dark:bg-[#2f2440] dark:text-[#D7AEFB]",
  fastag: "bg-[#E6F4EA] text-[#188038] dark:bg-[#1d3324] dark:text-[#81C995]",
  creditcard: "bg-[#FCE8E6] text-[#C5221F] dark:bg-[#3b2321] dark:text-[#F28B82]",
  rent: "bg-[#E4F7FB] text-[#007B83] dark:bg-[#1c3236] dark:text-[#78D9EC]",
};
