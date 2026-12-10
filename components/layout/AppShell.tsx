"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/store/useHydrated";
import { LogoMark } from "@/components/brand/Logo";
import { ThemeSync } from "./ThemeSync";

function Splash() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-background">
      <LogoMark size={96} />
      <span className="absolute bottom-16 text-[30px] font-medium tracking-tight text-foreground">Z and O Pay</span>
      <span className="sr-only">Loading</span>
    </div>
  );
}

/**
 * Phone-like frame (max 430px, centred on desktop) and store hydration gate.
 * There is no setup flow: on first open a ready-made profile with a linked
 * bank account is created, so the app opens straight on the home screen.
 * `transform` on the frame makes `position: fixed` children (sheets, payment
 * overlays) stay inside the frame on desktop.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const onboarded = useAppStore((s) => s.onboarded);
  const setupDefaultProfile = useAppStore((s) => s.setupDefaultProfile);
  const theme = useAppStore((s) => s.settings.theme);
  const blocked = !hydrated || !onboarded;

  useEffect(() => {
    if (hydrated && !onboarded) setupDefaultProfile();
  }, [hydrated, onboarded, setupDefaultProfile]);

  return (
    <div className="flex min-h-[100dvh] justify-center md:items-center md:py-4">
      <div
        id="app-frame"
        className="relative h-[100dvh] w-full max-w-[430px] overflow-hidden bg-background [transform:translateZ(0)] md:h-[min(900px,calc(100dvh-2rem))] md:rounded-[36px] md:border-[6px] md:border-neutral-800 md:shadow-2xl dark:md:border-neutral-700"
      >
        <ThemeSync />
        {blocked ? <Splash /> : children}
        <Toaster
          position="bottom-center"
          theme={theme === "system" ? "system" : theme}
          offset={92}
          gap={8}
          visibleToasts={1}
          duration={2500}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "flex w-[calc(100%-32px)] mx-4 items-center gap-3 rounded-[4px] bg-[#313033] px-4 py-3.5 text-[15px] text-[#F4EFF4] shadow-lg dark:bg-[#E3E3E3] dark:text-[#1f1f1f]",
              description: "text-[13px] opacity-80",
              icon: "hidden",
            },
          }}
        />
      </div>
    </div>
  );
}
