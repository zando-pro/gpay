import { firstParam, type SearchParams } from "@/lib/utils";
import { AmountScreen } from "./AmountScreen";

export default function PayPage({ params, searchParams }: { params: { id: string }; searchParams: SearchParams }) {
  return (
    <AmountScreen
      contactId={params.id}
      initialAmount={firstParam(searchParams.am)}
      initialNote={firstParam(searchParams.tn)}
      requestId={firstParam(searchParams.req)}
      mode={firstParam(searchParams.mode) === "request" ? "request" : "pay"}
      lockAmount={firstParam(searchParams.lock) === "1" || Boolean(firstParam(searchParams.req))}
    />
  );
}
