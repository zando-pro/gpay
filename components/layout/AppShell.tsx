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
 * Full screen on every phone and tablet; a phone-like frame (430px, centred) only on desktop. Also the store hydration gate.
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
    <div className="flex min-h-[100dvh] justify-center bg-background desk:items-center desk:bg-neutral-200 desk:py-4 dark:desk:bg-neutral-950">
      <div
        id="app-frame"
        className="relative h-[100dvh] w-full overflow-hidden bg-background [transform:translateZ(0)] desk:h-[min(900px,calc(100dvh-2rem))] desk:max-w-[430px] desk:rounded-[36px] desk:border-[6px] desk:border-neutral-800 desk:shadow-2xl dark:desk:border-neutral-700"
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
