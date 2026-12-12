import type { Bank } from "@/types";

export const BANKS: Bank[] = [
  { id: "sbi", name: "State Bank of India", short: "SBI", color: "#1F4E9C", ifscPrefix: "SBIN", logo: "/banks/sbi.png" },
  { id: "hdfc", name: "HDFC Bank", short: "HDFC", color: "#004C8F", ifscPrefix: "HDFC", logo: "/banks/hdfc.png" },
  { id: "hsbc", name: "HSBC Bank", short: "HSBC", color: "#DB0011", ifscPrefix: "HSBC", logo: "/banks/hsbc.png" },
  { id: "icici", name: "ICICI Bank", short: "ICICI", color: "#AE282E", ifscPrefix: "ICIC", logo: "/banks/icici.png" },
  { id: "axis", name: "Axis Bank", short: "AXIS", color: "#97144D", ifscPrefix: "UTIB", logo: "/banks/axis.png" },
  { id: "kotak", name: "Kotak Mahindra Bank", short: "KOTAK", color: "#D2232A", ifscPrefix: "KKBK", logo: "/banks/kotak.png" },
  { id: "indian", name: "Indian Bank", short: "IB", color: "#1C3F94", ifscPrefix: "IDIB", logo: "/banks/indian.png" },
  { id: "iob", name: "Indian Overseas Bank", short: "IOB", color: "#0D4C92", ifscPrefix: "IOBA", logo: "/banks/iob.png" },
  { id: "canara", name: "Canara Bank", short: "CNRB", color: "#0B6EB5", ifscPrefix: "CNRB", logo: "/banks/canara.png" },
  { id: "pnb", name: "Punjab National Bank", short: "PNB", color: "#A20A3A", ifscPrefix: "PUNB", logo: "/banks/pnb.png" },
  { id: "bob", name: "Bank of Baroda", short: "BOB", color: "#E2541B", ifscPrefix: "BARB", logo: "/banks/bob.png" },
  { id: "union", name: "Union Bank of India", short: "UBI", color: "#C8102E", ifscPrefix: "UBIN", logo: "/banks/union.png" },
  { id: "idfc", name: "IDFC FIRST Bank", short: "IDFC", color: "#9C1D26", ifscPrefix: "IDFB", logo: "/banks/idfc.png" },
  { id: "yes", name: "Yes Bank", short: "YES", color: "#0060AA", ifscPrefix: "YESB", logo: "/banks/yes.png" },
  { id: "federal", name: "Federal Bank", short: "FED", color: "#1B3D6E", ifscPrefix: "FDRL", logo: "/banks/federal.png" },
  { id: "indusind", name: "IndusInd Bank", short: "IIB", color: "#8B1D41", ifscPrefix: "INDB", logo: "/banks/indusind.png" },
  { id: "tmb", name: "Tamilnad Mercantile Bank", short: "TMB", color: "#1B5E20", ifscPrefix: "TMBL", logo: "/banks/tmb.png" },
];

export const POPULAR_BANK_IDS = ["sbi", "hdfc", "icici", "axis", "kotak", "indian", "iob", "canara"];

export function getBank(id: string): Bank {
  return BANKS.find((b) => b.id === id) ?? BANKS[0];
}
