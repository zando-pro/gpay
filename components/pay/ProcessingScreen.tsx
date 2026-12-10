"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { formatINR } from "@/lib/format";

/** Bottom "Transferring ₹…" bar shown over the current screen while a payment is processed. */
export function ProcessingScreen({ amount, payeeName, label }: { amount?: number; payeeName?: string; label?: string }) {
  const text = label ?? (amount !== undefined ? `Transferring ${formatINR(amount)}` : "Processing");
  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-background/40" role="status" aria-live="polite">
      <motion.div
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="flex h-[80px] items-center gap-3 rounded-t-[28px] bg-[#e9eef6] px-6 dark:bg-[#2b2c2e] safe-bottom"
      >
        <motion.span animate={{ opacity: [1, 0.45, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}>
          <ShieldCheck className="h-6 w-6 fill-[#A6C6F8] text-[#062D6E]" />
        </motion.span>
        <span className="text-[17px]">
          {text}
          {payeeName && <span className="sr-only"> to {payeeName}</span>}
        </span>
      </motion.div>
    </div>
  );
}
