import { useEffect } from "react";

type NativeBridge = {
  nativePromise?: (plugin: string, method: string, options?: object) => Promise<unknown>;
  isNativePlatform?: () => boolean;
};

function bridge(): NativeBridge | null {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: NativeBridge }).Capacitor;
  if (!cap || typeof cap.nativePromise !== "function") return null;
  if (cap.isNativePlatform && !cap.isNativePlatform()) return null;
  return cap;
}

/** Allow (true) or block (false) screenshots and screen recording in the Android app. */
export function setScreenshotAllowed(allowed: boolean): void {
  const cap = bridge();
  if (!cap?.nativePromise) return;
  cap.nativePromise("AppSecure", "set", { secure: !allowed }).catch(() => {});
}

/**
 * While this component is mounted, allow screenshots (the app blocks them everywhere
 * else, like Google Pay). Screenshot blocking is restored on unmount.
 */
export function useAllowScreenshot(): void {
  useEffect(() => {
    setScreenshotAllowed(true);
    return () => setScreenshotAllowed(false);
  }, []);
}
