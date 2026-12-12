"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/store/useHydrated";
import { LOGO_SPLASH_DATA_URI } from "@/components/brand/logo-data-uri";
import { ThemeSync } from "./ThemeSync";

function Splash() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-background">
      {/* Inlined data URI so the Google Pay logo paints instantly on the opening flash. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_SPLASH_DATA_URI} width={96} height={96} alt="Google Pay logo" style={{ width: 96, height: 96 }} />
      <span className="absolute bottom-16 text-[30px] font-medium tracking-tight text-foreground">UPI Pay</span>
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
        {/* No <Toaster />: pop-up messages ("… is coming soon", help, success notes) are turned off app-wide. */}
      </div>
    </div>
  );
}
