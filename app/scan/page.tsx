"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CameraOff, Flashlight, FlashlightOff, ImageUp, MoreVertical, QrCode, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { QrScanner, scanImageFile } from "@/components/scan/QrScanner";
import { useGoBack } from "@/components/layout/Screen";
import { useAppStore } from "@/store/useAppStore";
import { buildUpiUri, nameFromVpa, parseUpi } from "@/lib/upi";
import { vibrate } from "@/lib/sound";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SAMPLE_QR = buildUpiUri({ pa: "thangam.bakery@zobiz", pn: "THANGAM BAKERY", am: "180", tn: "Cake order", mc: "5462" });

export default function ScanPage() {
  const t = useT();
  const router = useRouter();
  const goBack = useGoBack("/");
  const user = useAppStore((s) => s.user);
  const addOrGetContact = useAppStore((s) => s.addOrGetContact);
  const [torch, setTorch] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanKey, setScanKey] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const handle = (text: string) => {
    const p = parseUpi(text);
    if (!p) {
      toast.error("This is not a valid UPI QR code");
      setTimeout(() => setScanKey((k) => k + 1), 1200);
      return;
    }
    if (user && p.pa.toLowerCase() === user.upiId.toLowerCase()) {
      toast("This is your own QR code");
      setTimeout(() => setScanKey((k) => k + 1), 1200);
      return;
    }
    vibrate(60);
    const contact = addOrGetContact({
      name: p.pn ?? nameFromVpa(p.pa),
      upiId: p.pa,
      kind: p.mc ? "merchant" : "person",
      category: p.mc ? "Merchant" : undefined,
    });
    const qs = new URLSearchParams();
    if (p.am) {
      qs.set("am", p.am);
      qs.set("lock", "1");
    }
    if (p.tn) qs.set("tn", p.tn);
    const query = qs.toString();
    router.replace(`/pay/${contact.id}${query ? `?${query}` : ""}`);
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      handle(await scanImageFile(file));
    } catch {
      toast.error("No QR code found in that image");
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-black text-white">
      <div className="absolute inset-0">
        {!error && (
          <QrScanner key={scanKey} torch={torch} onResult={handle} onError={setError} onTorchSupport={setTorchSupported} />
        )}
      </div>

      <header className="relative z-20 flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10" aria-label="Close">
          <X className="h-6 w-6" />
        </button>
        <span className="flex">
          {torchSupported && (
            <button
              type="button"
              onClick={() => setTorch((v) => !v)}
              className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10"
              aria-label={torch ? "Turn flashlight off" : "Turn flashlight on"}
              aria-pressed={torch}
            >
              {torch ? <Flashlight className="h-6 w-6 text-yellow-300" /> : <FlashlightOff className="h-6 w-6" />}
            </button>
          )}
          <Link href="/my-qr" className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10" aria-label={t("myQr")}>
            <QrCode className="h-6 w-6" />
          </Link>
          <Link href="/new-payee?mode=upi" className="tap inline-flex items-center justify-center rounded-full hover:bg-white/10" aria-label="Enter UPI ID">
            <MoreVertical className="h-6 w-6" />
          </Link>
        </span>
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center pt-6">
        {/* Viewfinder */}
        <div className="relative h-[300px] w-[310px]">
          <div className="absolute inset-[10px] rounded-[20px] bg-white/10" />
          {[
            "left-0 top-0 border-l-[5px] border-t-[5px] rounded-tl-[26px]",
            "right-0 top-0 border-r-[5px] border-t-[5px] rounded-tr-[26px]",
            "bottom-0 left-0 border-b-[5px] border-l-[5px] rounded-bl-[26px]",
            "bottom-0 right-0 border-b-[5px] border-r-[5px] rounded-br-[26px]",
          ].map((c) => (
            <span key={c} className={cn("pointer-events-none absolute h-14 w-14 border-white", c)} />
          ))}
          {!error && <span className="pointer-events-none absolute inset-x-6 h-0.5 animate-scanline rounded-full bg-[#A6C6F8] shadow-[0_0_12px_2px_rgba(166,198,248,.7)]" />}
          {error && (
            <div className="absolute inset-[10px] flex flex-col items-center justify-center gap-3 rounded-[20px] bg-black/80 px-6 text-center" role="alert">
              <CameraOff className="h-9 w-9 text-white/80" />
              <p className="text-[14px] text-white/90">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setScanKey((k) => k + 1);
                }}
                className="h-9 rounded-full border border-white/40 px-4 text-[14px]"
              >
                Try camera again
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-8 inline-flex h-[34px] items-center gap-2.5 rounded-full bg-[#E3E3E3] px-4 text-[15px] font-medium text-[#1f1f1f]"
        >
          <ImageUp className="h-4 w-4" /> Upload from gallery
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} aria-label="Upload QR image" />
      </div>

      <div className="relative z-20 shrink-0 rounded-t-[28px] bg-[#2b2c2e] px-5 pb-6 pt-3 text-center safe-bottom">
        <span className="mx-auto mb-4 block h-1 w-6 rounded-full bg-white/70" aria-hidden />
        <p className="text-[17px] font-medium">Scan any QR code to pay</p>
        <p className="mt-1.5 text-[15px] text-white/70">Works with any UPI app QR code</p>
        <button type="button" onClick={() => handle(SAMPLE_QR)} className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#A6C6F8]">
          <Sparkles className="h-4 w-4" /> Try a sample QR
        </button>
      </div>
    </div>
  );
}
