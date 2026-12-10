"use client";

import { useState } from "react";
import { getBank } from "@/data/banks";
import { cn } from "@/lib/utils";

/**
 * Bank mark on a white tile: the bank's logo image (public/banks/<id>.png),
 * or a brand-coloured monogram when the bank has no logo or it fails to load.
 */
export function BankLogo({
  bankId,
  size = 40,
  width = size,
  logoScale = 0.8,
  className,
}: {
  bankId: string;
  /** Tile height in px (and width, unless `width` is given). */
  size?: number;
  /** Tile width in px, for wide tiles such as the Check balance list. */
  width?: number;
  /** Logo height as a fraction of the tile height. */
  logoScale?: number;
  className?: string;
}) {
  const bank = getBank(bankId);
  // Remember which src failed, so switching to another bank tries its logo again.
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = bank.logo && bank.logo !== failedSrc;

  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white font-bold", className)}
      style={{ width, height: size }}
    >
      {showImage ? (
        // Plain <img>: tiny static PNGs, and next/image's optimiser adds nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bank.logo}
          alt=""
          width={size}
          height={size}
          draggable={false}
          onError={() => setFailedSrc(bank.logo)}
          className="object-contain"
          style={{ width: size * logoScale, height: size * logoScale }}
        />
      ) : (
        <span
          className="inline-flex items-center justify-center rounded-[22%] text-white"
          style={{
            width: size * 0.78,
            height: size * 0.78,
            backgroundColor: bank.color,
            fontSize: bank.short.length > 3 ? size * 0.2 : size * 0.26,
          }}
        >
          {bank.short}
        </span>
      )}
    </span>
  );
}
