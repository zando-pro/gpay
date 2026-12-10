"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Check, Gift, MoreVertical, PartyPopper, Plane, Smile, X } from "lucide-react";
import { RewardPattern, RewardsHeaderArt } from "@/components/brand/KitArt";
import { comingSoon } from "@/lib/soon";
import { cn } from "@/lib/utils";
import { useGoBack } from "@/components/layout/Screen";
import { ScratchCanvas } from "@/components/rewards/ScratchCanvas";
import { Button } from "@/components/ui/button";
import { useAppStore, usePrimaryAccount } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { formatAmount, formatShortDate, shortAccount } from "@/lib/format";
import { playSuccessChime, vibrate } from "@/lib/sound";
import { useT } from "@/lib/i18n";
import type { ScratchCard } from "@/types";

const CARD = 280;

function CardFace({ card, big }: { card: ScratchCard; big?: boolean }) {
  const won = card.amount > 0;
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl bg-card p-4 text-center">
      {won ? (
        <>
          <PartyPopper className={big ? "h-12 w-12 text-warning" : "h-8 w-8 text-warning"} />
          <p className={big ? "mt-3 text-sm text-muted-foreground" : "mt-2 text-xs text-muted-foreground"}>You won</p>
          <p className={big ? "text-4xl font-semibold" : "text-2xl font-semibold"}>{formatAmount(card.amount)}</p>
          <p className="mt-1 text-xs text-success">Cashback</p>
        </>
      ) : (
        <>
          <Smile className={big ? "h-12 w-12 text-primary" : "h-8 w-8 text-primary"} />
          <p className={big ? "mt-3 text-lg font-medium" : "mt-2 text-sm font-medium"}>Better luck next time</p>
        </>
      )}
    </div>
  );
}

export default function RewardsPage() {
  const t = useT();
  const cards = useAppStore((s) => s.scratchCards);
  const scratchCard = useAppStore((s) => s.scratchCard);
  const primary = usePrimaryAccount();
  const [openId, setOpenId] = useState<string | null>(null);
  const goBack = useGoBack("/");
  const [revealed, setRevealed] = useState(false);

  const earned = useMemo(() => cards.filter((c) => c.scratched).reduce((s, c) => s + c.amount, 0), [cards]);
  const unscratched = cards.filter((c) => !c.scratched).length;
  const open = cards.find((c) => c.id === openId);

  const reveal = () => {
    if (!open || revealed) return;
    setRevealed(true);
    const amt = scratchCard(open.id);
    vibrate(amt > 0 ? [40, 30, 80] : 30);
    if (amt > 0) playSuccessChime();
  };

  const close = () => {
    setOpenId(null);
    setRevealed(false);
  };

  return (
    <div className="flex h-full flex-col bg-background">
      <div className="relative h-[124px] shrink-0 overflow-hidden">
        <RewardsHeaderArt />
        <header className="relative flex h-14 items-center gap-1 px-1.5">
          <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10" aria-label="Back">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <h1 className="flex-1 truncate pl-2 text-[22px] font-normal">{formatAmount(earned).replace("₹", "₹ ")} total rewards</h1>
          <button type="button" onClick={() => comingSoon("More options")} className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10" aria-label="More options">
            <MoreVertical className="h-6 w-6" />
          </button>
        </header>
      </div>

      <main className="flex-1 overflow-y-auto pb-10">
        {/* Milestone strip */}
        <div className="no-scrollbar flex items-center gap-4 overflow-x-auto px-[14px] pb-2 pt-3" aria-label="Payment streak">
          {[0, 1].map((i) => (
            <span key={`d${i}`} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#33A853] text-white">
              <Check className="h-5 w-5" strokeWidth={3} />
            </span>
          ))}
          {[78, 78, 78, 81, 82, 83, 84].map((n, i) => (
            <span
              key={`n${i}`}
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[17px]",
                i < 3 ? "bg-[#1A73E9] text-white" : "bg-[#D2E4FC] text-[#062D6E]"
              )}
            >
              {n}
            </span>
          ))}
        </div>

        {/* Sponsored offer */}
        <Link href="/offers" className="mx-4 mt-4 flex h-[168px] overflow-hidden rounded-2xl bg-card">
          <span className="relative w-[98px] shrink-0 bg-gradient-to-b from-[#64B5F6] via-[#81C784] to-[#FB8C00]">
            <Plane className="absolute left-5 top-12 h-12 w-12 -rotate-12 text-white" strokeWidth={1.4} />
          </span>
          <span className="flex flex-1 flex-col p-3">
            <span className="flex items-center gap-2 text-[15px]">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F4511E] text-[12px] font-bold text-white">t</span>
              TripGo
            </span>
            <span className="mt-3 text-[17px]">Get 15% off</span>
            <span className="mt-1 text-[15px] leading-5 text-foreground/90">Max ₹1200 discount on first domestic flight</span>
            <span className="mt-auto self-end text-[15px] font-medium text-primary">Get now</span>
          </span>
        </Link>

        <h2 className="px-4 pb-4 pt-7 text-[22px] font-normal">Your rewards</h2>
        <p className="-mt-2 px-4 pb-4 text-[13px] text-muted-foreground">
          {unscratched} to scratch · Earn a card on every payment of ₹100 or more
        </p>
        <ul className="grid grid-cols-2 gap-3 px-4">
          {cards.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setRevealed(c.scratched);
                  setOpenId(c.id);
                }}
                className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-border text-left"
                aria-label={c.scratched ? `Scratched card: ${c.amount > 0 ? formatAmount(c.amount) : "no cashback"}` : "Unscratched card. Tap to scratch"}
              >
                {c.scratched ? (
                  <span className="flex h-full flex-col bg-black">
                    <span className="flex h-[52%] items-center justify-center bg-[#d3e3fd]">
                      <Gift className="h-12 w-12 text-[#1A73E9]" strokeWidth={1.4} />
                    </span>
                    <span className="flex flex-1 flex-col justify-center px-3">
                      <span className="text-[22px]">{c.amount > 0 ? formatAmount(c.amount) : "Better luck next time"}</span>
                      <span className="text-[13px] font-medium">{c.amount > 0 ? "Cashback received" : c.source}</span>
                    </span>
                  </span>
                ) : (
                  <>
                    <RewardPattern tone={i % 3 === 1 ? "orange" : "blue"} />
                    <span className="absolute right-3 top-3 rounded-full bg-success-soft px-2 py-0.5 text-[12px] font-medium text-[#C1EFCE]">New</span>
                  </>
                )}
              </button>
              <p className="mt-1 truncate px-1 text-[12px] text-muted-foreground">
                {c.source} · {formatShortDate(c.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      </main>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/75 px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Scratch card"
          >
            <button type="button" onClick={close} className="tap absolute right-3 top-3 inline-flex items-center justify-center rounded-full text-white hover:bg-white/10" aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="relative overflow-hidden rounded-3xl shadow-2xl"
              style={{ width: CARD, height: CARD }}
            >
              <CardFace card={open} big />
              <AnimatePresence>
                {!revealed && (
                  <motion.div exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                    <ScratchCanvas width={CARD} height={CARD} onReveal={reveal} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <div className="mt-6 w-full max-w-[280px] text-center text-white">
              {revealed ? (
                <>
                  <p className="text-sm opacity-90">
                    {open.amount > 0 && primary
                      ? `${formatAmount(open.amount)} credited to ${getBank(primary.bankId).name} ${shortAccount(primary.accountNumber)}`
                      : "No cashback this time – keep paying to win more cards."}
                  </p>
                  <Button className="mt-4 w-full" onClick={close}>
                    {t("done")}
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm opacity-90">Drag your finger across the card to scratch</p>
                  <Button variant="ghost" className="mt-2 text-white hover:bg-white/10" onClick={reveal}>
                    Reveal without scratching
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
