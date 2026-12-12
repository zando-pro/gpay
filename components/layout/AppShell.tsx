"use client";

import { useCallback, useEffect, useState } from "react";
import { Fingerprint } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/store/useHydrated";
import { LOGO_SPLASH_DATA_URI } from "@/components/brand/logo-data-uri";
import { isBiometricAvailable, verifyWithBiometric } from "@/lib/biometric";
import { BRAND } from "@/lib/brand";
import { ThemeSync } from "./ThemeSync";

/** Opening flash: the Google Pay logo on the brand dark background (never white). */
function Splash() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center" style={{ background: "#131313" }}>
      {/* Inlined data URI so the logo paints instantly on the opening flash. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_SPLASH_DATA_URI} width={104} height={104} alt={`${BRAND.name} logo`} style={{ width: 104, height: 104 }} />
      <span className="absolute bottom-16 text-[30px] font-medium tracking-tight text-white">{BRAND.name}</span>
      <span className="sr-only">Loading</span>
    </div>
  );
}

/** Fingerprint gate shown on every app open when the device supports biometrics. */
function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const unlock = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    const r = await verifyWithBiometric();
    setBusy(false);
    if (r === "ok") onUnlock();
    else setFailed(true);
  }, [onUnlock]);

  return (
    <div className="relative flex h-full flex-col items-center justify-center px-8" style={{ background: "#131313" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_SPLASH_DATA_URI} width={84} height={84} alt={`${BRAND.name} logo`} style={{ width: 84, height: 84 }} />
      <span className="mt-4 text-[26px] font-medium tracking-tight text-white">{BRAND.name}</span>
      <p className="mt-2 text-center text-[14px] text-white/60">Unlock to continue</p>
      <button
        type="button"
        onClick={unlock}
        disabled={busy}
        className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-primary px-7 py-3 text-[15px] font-medium text-primary-foreground disabled:opacity-60"
      >
        <Fingerprint className="h-5 w-5" />
        {busy ? "Verifying…" : "Unlock"}
      </button>
      {failed && <p className="mt-4 text-[13px] text-white/60">Couldn&apos;t verify. Tap Unlock to try again.</p>}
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

  // null = still checking whether the device has a fingerprint / screen lock.
  const [canBio, setCanBio] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (hydrated && !onboarded) setupDefaultProfile();
  }, [hydrated, onboarded, setupDefaultProfile]);

  useEffect(() => {
    let active = true;
    isBiometricAvailable().then(async (ok) => {
      if (!active) return;
      setCanBio(ok);
      if (!ok) {
        setUnlocked(true); // no biometric hardware → nothing to gate on
        return;
      }
      // Native Android can prompt without a tap; on the web the user taps Unlock.
      const r = await verifyWithBiometric();
      if (active && r === "ok") setUnlocked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const content = () => {
    if (!hydrated || canBio === null) return <Splash />;
    if (canBio && !unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />;
    if (!onboarded) return <Splash />;
    return children;
  };

  return (
    <div className="flex min-h-[100dvh] justify-center bg-background desk:items-center desk:bg-neutral-200 desk:py-4 dark:desk:bg-neutral-950">
      <div
        id="app-frame"
        className="relative h-[100dvh] w-full overflow-hidden bg-background [transform:translateZ(0)] desk:h-[min(900px,calc(100dvh-2rem))] desk:max-w-[430px] desk:rounded-[36px] desk:border-[6px] desk:border-neutral-800 desk:shadow-2xl dark:desk:border-neutral-700"
      >
        <ThemeSync />
        {content()}
        {/* No <Toaster />: pop-up messages ("… is coming soon", help, success notes) are turned off app-wide. */}
      </div>
    </div>
  );
}
