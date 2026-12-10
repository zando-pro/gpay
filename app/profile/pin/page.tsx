import { firstParam, type SearchParams } from "@/lib/utils";
import { PinManager } from "./PinManager";

export default function PinPage({ searchParams }: { searchParams: SearchParams }) {
  return <PinManager mode={firstParam(searchParams.mode) === "forgot" ? "forgot" : "change"} />;
}
