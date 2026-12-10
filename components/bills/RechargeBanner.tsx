import Link from "next/link";
import { RechargeBannerArt } from "@/components/brand/KitArt";

/** "Recharge smarter" promo card used on the bills and recharge screens. */
export function RechargeBanner() {
  return (
    <div className="relative mx-[22px] h-[132px] overflow-hidden rounded-xl bg-black text-white">
      <div className="relative z-[1] flex h-full flex-col p-4">
        <p className="text-[15px] font-medium">Recharge smarter</p>
        <p className="mt-1 max-w-[160px] text-[15px] leading-5 text-white/80">Unlock ₹0 platform fee after your first recharge</p>
        <Link href="/bills/mobile" className="mt-auto text-[15px] font-medium text-[#A6C6F8]">
          Recharge now
        </Link>
      </div>
      <div className="absolute bottom-0 right-0 h-[132px] w-[170px]">
        <RechargeBannerArt />
      </div>
    </div>
  );
}
