"use client";

import Link from "next/link";
import { Screen } from "@/components/layout/Screen";
import { OFFERS } from "@/data/offers";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function OffersPage() {
  const t = useT();
  return (
    <Screen title={t("offers")}>
      <ul className="space-y-3 px-4 py-4">
        {OFFERS.map((o) => (
          <li key={o.id}>
            <Link href={o.href} className={cn("flex items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white", o.gradient)}>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold leading-snug">{o.title}</p>
                <p className="mt-1 text-sm opacity-90">{o.subtitle}</p>
                <span className="mt-3 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-medium">{o.cta}</span>
              </div>
              <span className="text-5xl" aria-hidden>
                {o.emoji}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
