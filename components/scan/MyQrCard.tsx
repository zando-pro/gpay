"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { toBlob, toPng } from "html-to-image";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Copy, Download, MoreVertical, ScanLine, Share2 } from "lucide-react";
import { useGoBack } from "@/components/layout/Screen";
import { toast } from "sonner";
import { Avatar } from "@/components/common/Avatar";
import { AccountPicker, BankTile } from "@/components/pay/AccountPicker";
import { LOGO_DATA_URI } from "@/components/brand/Logo";
import { useAppStore, usePrimaryAccount } from "@/store/useAppStore";
import { getBank } from "@/data/banks";
import { buildUpiUri } from "@/lib/upi";

export function MyQrCard() {
  const user = useAppStore((s) => s.user);
  const primary = usePrimaryAccount();
  const setPrimary = useAppStore((s) => s.setPrimary);
  const [picker, setPicker] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const goBack = useGoBack("/profile");

  if (!user) return null;
  const uri = buildUpiUri({ pa: user.upiId, pn: user.name });

  const render = async () => {
    if (!cardRef.current) throw new Error("no card");
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--card").trim();
    return { node: cardRef.current, options: { pixelRatio: 3, cacheBust: true, backgroundColor: bg ? `hsl(${bg})` : "#fff" } };
  };

  const download = async () => {
    try {
      const { node, options } = await render();
      const url = await toPng(node, options);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${user.upiId.replace(/[^a-z0-9]/gi, "_")}-qr.png`;
      a.click();
      toast.success("QR code saved");
    } catch {
      toast.error("Could not save the QR code");
    }
  };

  const share = async () => {
    try {
      const { node, options } = await render();
      const blob = await toBlob(node, options);
      if (!blob) throw new Error("no blob");
      const file = new File([blob], "my-upi-qr.png", { type: "image/png" });
      const text = `Pay me on UPI: ${user.upiId}`;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My UPI QR", text });
      } else if (navigator.share) {
        await navigator.share({ title: "My UPI QR", text });
      } else {
        await navigator.clipboard.writeText(user.upiId);
        toast.success("UPI ID copied – sharing is not supported in this browser");
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      toast.error("Could not share");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(user.upiId);
      toast.success("UPI ID copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center justify-between px-1.5">
        <button type="button" onClick={goBack} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
          <ArrowLeft className="h-6 w-6" />
        </button>
        <span className="flex">
          <button type="button" onClick={download} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Download QR code">
            <Download className="h-6 w-6" />
          </button>
          <button type="button" onClick={copy} className="tap inline-flex items-center justify-center rounded-full hover:bg-muted" aria-label="Copy UPI ID">
            <MoreVertical className="h-6 w-6" />
          </button>
        </span>
      </header>
      <div className="flex flex-1 flex-col overflow-y-auto pt-2">
      <div ref={cardRef} className="mx-[22px] rounded-2xl bg-card px-5 pb-6 pt-5 text-center text-card-foreground">
        <div className="flex items-center justify-center gap-2.5">
          <Avatar name={user.name} color={user.color} size={32} />
          <p className="text-[24px]">{user.name}</p>
        </div>
        <div className="mx-auto mt-4 w-fit rounded-lg bg-white p-2">
          <QRCodeCanvas
            value={uri}
            size={214}
            level="H"
            bgColor="#ffffff"
            fgColor="#000000"
            imageSettings={{ src: LOGO_DATA_URI, height: 44, width: 44, excavate: true }}
          />
        </div>
        <p className="mt-3 text-[13px]">Scan to pay with any UPI app</p>
        {primary && (
          <button
            type="button"
            onClick={() => setPicker(true)}
            className="mt-5 inline-flex items-center gap-2.5 text-[15px]"
            aria-label={`Receiving in ${getBank(primary.bankId).name} ${primary.accountNumber.slice(-4)}. Change bank account`}
          >
            <BankTile bankId={primary.bankId} />
            {getBank(primary.bankId).name} {primary.accountNumber.slice(-4)}
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
        <button type="button" onClick={copy} className="mt-4 flex w-full items-center justify-center gap-1.5 text-[15px]" aria-label="Copy UPI ID">
          UPI ID: {user.upiId}
          <Copy className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-4 text-center text-[15px] text-muted-foreground">
        Want to receive in another account?{" "}
        <button type="button" onClick={() => setPicker(true)} className="text-primary underline underline-offset-2">
          Switch
        </button>
      </p>

      <div className="mt-auto flex justify-center gap-2.5 pb-6 pt-10">
        <Link href="/scan" className="inline-flex h-[38px] items-center gap-2 rounded-full border border-input px-4 text-[15px] font-medium text-primary">
          <ScanLine className="h-4 w-4" /> Open scanner
        </Link>
        <button type="button" onClick={share} className="inline-flex h-[38px] items-center gap-2 rounded-full bg-primary px-4 text-[15px] font-medium text-primary-foreground">
          <Share2 className="h-4 w-4" /> Share QR code
        </button>
      </div>
      </div>
      {picker && primary && (
        <AccountPicker
          value={primary.id}
          onChange={(id) => {
            if (id !== primary.id) {
              setPrimary(id);
              const acc = useAppStore.getState().accounts.find((a) => a.id === id);
              if (acc) toast.success(`Money you receive will go to ${getBank(acc.bankId).name} ${acc.accountNumber.slice(-4)}`);
            }
          }}
          forceOpen
          onClose={() => setPicker(false)}
        />
      )}
    </div>
  );
}

