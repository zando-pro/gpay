import { ReceiptScreen } from "./ReceiptScreen";

export default function ReceiptPage({ params }: { params: { id: string } }) {
  return <ReceiptScreen txnId={params.id} />;
}
