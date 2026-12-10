"use client";

import { useEffect, useId, useRef } from "react";
import type { Html5Qrcode } from "html5-qrcode";

interface QrScannerProps {
  onResult: (text: string) => void;
  onError: (message: string) => void;
  onTorchSupport?: (supported: boolean) => void;
  torch: boolean;
}

type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };

/** Live camera QR scanner (rear camera) built on html5-qrcode. */
export function QrScanner({ onResult, onError, onTorchSupport, torch }: QrScannerProps) {
  const elementId = `qr-reader-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const handled = useRef(false);
  const cbs = useRef({ onResult, onError, onTorchSupport });
  cbs.current = { onResult, onError, onTorchSupport };

  useEffect(() => {
    let cancelled = false;
    let startPromise: Promise<unknown> | null = null;

    (async () => {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        cbs.current.onError("Camera needs HTTPS. Open the app over https:// (e.g. on Vercel) or use gallery upload.");
        return;
      }
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
      if (cancelled) return;
      const scanner = new Html5Qrcode(elementId, { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
      scannerRef.current = scanner;
      startPromise = scanner.start(
        { facingMode: "environment" },
        { fps: 12 },
        (text) => {
          if (handled.current) return;
          handled.current = true;
          cbs.current.onResult(text);
        },
        () => undefined
      );
      try {
        await startPromise;
        if (cancelled) return;
        try {
          const caps = scanner.getRunningTrackCapabilities() as TorchCapabilities;
          cbs.current.onTorchSupport?.(Boolean(caps.torch));
        } catch {
          cbs.current.onTorchSupport?.(false);
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        cbs.current.onError(
          /permission|notallowed|denied/i.test(msg)
            ? "Camera permission denied. Allow camera access in your browser settings, or upload a QR image."
            : "Could not start the camera. Try uploading a QR image instead."
        );
      }
    })();

    return () => {
      cancelled = true;
      const scanner = scannerRef.current;
      scannerRef.current = null;
      if (!scanner) return;
      Promise.resolve(startPromise)
        .then(() => (scanner.isScanning ? scanner.stop() : undefined))
        .then(() => scanner.clear())
        .catch(() => undefined);
    };
  }, [elementId]);

  useEffect(() => {
    const scanner = scannerRef.current;
    if (!scanner?.isScanning) return;
    scanner
      .applyVideoConstraints({ advanced: [{ torch } as MediaTrackConstraintSet] })
      .catch(() => undefined);
  }, [torch]);

  // html5-qrcode forces `position: relative` on its element, so it lives inside an absolutely positioned wrapper.
  return (
    <div className="absolute inset-0">
      <div id={elementId} className="qr-reader h-full w-full overflow-hidden" />
    </div>
  );
}

/** Decode a QR code from an image file (gallery upload). */
export async function scanImageFile(file: File): Promise<string> {
  const { Html5Qrcode } = await import("html5-qrcode");
  let holder = document.getElementById("qr-file-scan");
  if (!holder) {
    holder = document.createElement("div");
    holder.id = "qr-file-scan";
    holder.style.display = "none";
    document.body.appendChild(holder);
  }
  const scanner = new Html5Qrcode("qr-file-scan", false);
  try {
    return await scanner.scanFile(file, false);
  } finally {
    try {
      scanner.clear();
    } catch {
      /* ignore */
    }
  }
}
