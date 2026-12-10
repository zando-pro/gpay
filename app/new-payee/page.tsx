import { firstParam, type SearchParams } from "@/lib/utils";
import { NewPayeeScreen, type PayeeMode } from "./NewPayeeScreen";

export default function NewPayeePage({ searchParams }: { searchParams: SearchParams }) {
  const raw = firstParam(searchParams.mode);
  const mode: PayeeMode = raw === "bank" || raw === "upi" ? raw : "phone";
  return <NewPayeeScreen mode={mode} initialPhone={firstParam(searchParams.phone)} />;
}
