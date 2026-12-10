"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, IndianRupee } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/lib/i18n";
import { cn, initials } from "@/lib/utils";

type Tab = "home" | "money" | "you";

/** Three-tab bottom navigation: Home · Money · You. `active` overrides the route match. */
export function BottomNav({ active }: { active?: Tab }) {
  const t = useT();
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);

  const current: Tab = active ?? (pathname.startsWith("/money") ? "money" : pathname === "/profile" ? "you" : "home");

  const tabs: { id: Tab; href: string; label: string }[] = [
    { id: "home", href: "/", label: t("home") },
    { id: "money", href: "/money", label: t("money") },
    { id: "you", href: "/profile", label: t("you") },
  ];

  return (
    <nav aria-label="Main" className="shrink-0 bg-nav safe-bottom">
      <ul className="flex h-[72px] items-center">
        {tabs.map((tab) => {
          const on = tab.id === current;
          return (
            <li key={tab.id} className="flex-1">
              <Link href={tab.href} aria-current={on ? "page" : undefined} className="flex flex-col items-center gap-1 pt-1">
                <span
                  className={cn(
                    "inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors",
                    on ? "bg-pill text-pill-foreground" : "text-muted-foreground"
                  )}
                >
                  {tab.id === "home" && <House className="h-5 w-5" fill={on ? "currentColor" : "none"} strokeWidth={on ? 1.6 : 2} />}
                  {tab.id === "money" && (
                    <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full border-2 border-current">
                      <IndianRupee className="h-3 w-3" strokeWidth={2.6} />
                    </span>
                  )}
                  {tab.id === "you" && (
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium text-white"
                      style={{ backgroundColor: user?.color ?? "#0866C4" }}
                    >
                      {initials(user?.name ?? "You").slice(0, 1)}
                    </span>
                  )}
                </span>
                <span className={cn("text-[13px]", on ? "font-bold text-foreground" : "text-muted-foreground")}>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
