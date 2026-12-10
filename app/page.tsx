"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ScanQrIcon } from "@/components/brand/KitIcons";
import {
  BillsSection,
  BusinessesSection,
  GiftCardsSection,
  HomeHero,
  ManageMoneyList,
  QuickActions,
  QuickChips,
  RewardsSection,
  SendMoney,
} from "@/components/home/HomeSections";
import { PullToRefresh } from "@/components/home/PullToRefresh";
import { HomeSkeleton } from "@/components/home/HomeSkeleton";
import { BottomNav } from "@/components/layout/BottomNav";
import { sleep } from "@/lib/utils";

// Show the skeleton only on the first home visit of a session.
let booted = false;

export default function HomePage() {
  const [loading, setLoading] = useState(!booted);

  useEffect(() => {
    if (booted) return;
    const id = setTimeout(() => {
      booted = true;
      setLoading(false);
    }, 450);
    return () => clearTimeout(id);
  }, []);

  const refresh = async () => {
    setLoading(true);
    await sleep(900);
    setLoading(false);
  };

  return (
    <div className="relative flex h-full flex-col">
      <PullToRefresh onRefresh={refresh} className="flex-1">
        <HomeHero />
        {loading ? (
          <HomeSkeleton />
        ) : (
          <div className="pb-24">
            <QuickActions />
            <QuickChips />
            <SendMoney />
            <BillsSection />
            <BusinessesSection />
            <GiftCardsSection />
            <RewardsSection />
            <ManageMoneyList />
          </div>
        )}
      </PullToRefresh>

      {/* Floating Scan QR button, as in Google Pay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[88px] z-10 flex justify-center">
        <Link
          href="/scan"
          className="group pointer-events-auto inline-flex h-14 items-center gap-3 rounded-2xl bg-[#0b57d0] px-6 text-[17px] font-medium text-[#d3e3fd] shadow-[0_4px_12px_rgba(0,0,0,.45)] transition-transform active:scale-95 active:!bg-none dark:bg-[#0842a0]"
        >
          <ScanQrIcon className="h-6 w-6" />
          Scan QR
        </Link>
      </div>
      <BottomNav />
    </div>
  );
}
