import { notFound } from "next/navigation";
import { isBillType } from "@/data/bills";
import { MobileRecharge } from "./MobileRecharge";
import { BillPayment } from "./BillPayment";
import { RentPayment } from "./RentPayment";

export default function BillTypePage({ params }: { params: { type: string } }) {
  if (!isBillType(params.type)) notFound();
  if (params.type === "mobile") return <MobileRecharge />;
  if (params.type === "rent") return <RentPayment />;
  return <BillPayment type={params.type} />;
}
