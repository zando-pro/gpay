"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Fingerprint } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useHydrated } from "@/store/useHydrated";
import { LOGO_SPLASH_DATA_URI } from "@/components/brand/logo-data-uri";
import { isBiometricAvailable, verifyWithBiometric } from "@/lib/biometric";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { ThemeSync } from "./ThemeSync";

/**
 * The GPay logo with the Google Pay–style opening animation: a quick scale-up with a
 * slight overshoot and fade, then a soft continuous breathing pulse while the app loads.
 */
function AnimatedLogo({ size = 168 }: { size?: number }) {
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: [0.5, 1.09, 0.98, 1], opacity: [0, 1, 1, 1] }}
      transition={{ duration: 0.85, times: [0, 0.55, 0.8, 1], ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={{ scale: [1, 1.045, 1] }}
        transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, delay: 0.9 }}
      >
        {/* Inlined data URI so the logo paints instantly on the opening flash. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_SPLASH_DATA_URI} width={size} height={size} alt={`${BRAND.name} logo`} style={{ width: size, height: size }} />
      </motion.div>
    </motion.div>
  );
}

/** The "Google" branding pinned to the bottom of the opening flash. */
function BrandMarks() {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.85, duration: 0.5 }}
      className="absolute bottom-12 text-[30px] font-bold tracking-tight text-white"
    >
      Google
    </motion.span>
  );
}

/** Opening flash / lock screen: the animated GPay logo on the brand dark background (never white). */
function Splash() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center" style={{ background: "#131313" }}>
      <AnimatedLogo />
      <BrandMarks />
      <span className="sr-only">Loading</span>
    </div>
  );
}

/**
 * Fingerprint gate on every app open. Shows only the GPay logo (no lock icon, no buttons);
 * the phone's fingerprint prompt fires automatically as soon as the logo paints, and
 * re-arms itself if the user dismisses it. Tapping the screen retries immediately.
 */
function LockScreen({ onUnlock, native }: { onUnlock: () => void; native: boolean }) {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);

  // Native app: the phone's fingerprint prompt fires automatically and re-arms.
  useEffect(() => {
    if (!native) return;
    let active = true;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const prompt = async () => {
      if (!active || inFlight.current) return;
      inFlight.current = true;
      const r = await verifyWithBiometric();
      inFlight.current = false;
      if (!active) return;
      if (r === "ok") onUnlock();
      else retry = setTimeout(prompt, 600); // dismissed / not recognised → ask again
    };

    prompt();
    return () => {
      active = false;
      if (retry) clearTimeout(retry);
    };
  }, [native, onUnlock]);

  // Browser / iPhone: Face ID / Touch ID (WebAuthn) can only start from a tap.
  const tapUnlock = async () => {
    if (busy) return;
    setBusy(true);
    const r = await verifyWithBiometric();
    setBusy(false);
    // ok = Face ID passed; unavailable = device has no Face ID → let them in anyway.
    if (r === "ok" || r === "unavailable") onUnlock();
    // cancelled = dismissed Face ID → stay locked, they can tap again.
  };

  return (
    <div
      className="relative flex h-full flex-col items-center justify-center"
      style={{ background: "#131313" }}
      onClick={() => {
        if (native) {
          if (!inFlight.current) void verifyWithBiometric().then((r) => r === "ok" && onUnlock());
        } else {
          void tapUnlock();
        }
      }}
    >
      <AnimatedLogo />
      {!native && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void tapUnlock();
          }}
          className="absolute bottom-28 inline-flex flex-col items-center gap-2.5 text-white/85"
          aria-label="Unlock"
        >
          <span className={cn("inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/25", busy && "animate-pulse")}>
            <Fingerprint className="h-8 w-8" />
          </span>
          <span className="text-[13px] text-white/60">{busy ? "Verifying…" : "Tap to unlock"}</span>
        </button>
      )}
      <BrandMarks />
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
  const [native, setNative] = useState(false);

  useEffect(() => {
    if (hydrated && !onboarded) setupDefaultProfile();
  }, [hydrated, onboarded, setupDefaultProfile]);

  useEffect(() => {
    let active = true;
    const isNativeApp = !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    setNative(isNativeApp);
    if (!isNativeApp) {
      // Browser / PWA (incl. iPhone): show a tap-to-unlock lock on every open.
      setCanBio(true);
      return;
    }
    // Native app: real fingerprint, auto-fired by the LockScreen.
    isBiometricAvailable().then((ok) => {
      if (!active) return;
      setCanBio(ok);
      if (!ok) setUnlocked(true); // no biometric hardware → nothing to gate on
    });
    return () => {
      active = false;
    };
  }, []);

  // Android back button / edge-swipe: go back in app history instead of closing
  // the app; only exit when already on the home screen. (Native @capacitor/app.)
  useEffect(() => {
    const appPlugin = (window as unknown as {
      Capacitor?: { Plugins?: { App?: { addListener?: (e: string, cb: () => void) => unknown; exitApp?: () => void } } };
    }).Capacitor?.Plugins?.App;
    if (!appPlugin?.addListener) return;
    let handle: { remove?: () => void } | undefined;
    try {
      const onBack = () => {
        try {
          if (window.location.pathname !== "/") window.history.back();
          else appPlugin.exitApp?.();
        } catch {
          /* ignore */
        }
      };
      const res = appPlugin.addListener("backButton", onBack) as { remove?: () => void } | Promise<{ remove?: () => void }>;
      if (res && typeof (res as Promise<unknown>).then === "function") {
        (res as Promise<{ remove?: () => void }>).then((h) => (handle = h)).catch(() => {});
      } else {
        handle = res as { remove?: () => void };
      }
    } catch {
      /* back handling is best-effort; never block the app */
    }
    return () => handle?.remove?.();
  }, []);

  // Re-lock whenever the app is reopened after being sent to the background,
  // so a fingerprint is required every time the app is resumed.
  useEffect(() => {
    if (!canBio) return;
    let wasHidden = false;
    const onVisible = () => {
      if (document.hidden) wasHidden = true;
      else if (wasHidden) {
        wasHidden = false;
        setUnlocked(false);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [canBio]);

  const content = () => {
    if (!hydrated || canBio === null) return <Splash />;
    if (canBio && !unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} native={native} />;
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
