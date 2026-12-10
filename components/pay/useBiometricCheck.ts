"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isBiometricAvailable, verifyWithBiometric, type BiometricResult } from "@/lib/biometric";

/**
 * The phone's own fingerprint prompt, used instead of the UPI PIN.
 * `available` is null while the device is being checked.
 */
export function useBiometricCheck() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    isBiometricAvailable().then(setAvailable);
  }, []);

  /** Shows the device prompt. Resolves "busy" if one is already open (e.g. a double tap). */
  const run = useCallback(async (): Promise<BiometricResult | "busy"> => {
    if (busy.current) return "busy";
    busy.current = true;
    try {
      const res = await verifyWithBiometric();
      if (res === "unavailable") setAvailable(false);
      return res;
    } finally {
      busy.current = false;
    }
  }, []);

  return { available, run };
}
