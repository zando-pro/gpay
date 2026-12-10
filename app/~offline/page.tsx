"use client";

import { WifiOff } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";

export default function OfflinePage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
      <LogoMark size={56} />
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <WifiOff className="h-6 w-6" />
      </span>
      <h1 className="text-xl font-medium">You are offline</h1>
      <p className="text-sm text-muted-foreground">
        {BRAND.name} needs a connection to load this screen for the first time. Pages you have already opened keep
        working offline.
      </p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
