import { toast } from "sonner";
import { BRAND } from "@/lib/brand";

/** For entry points that are shown for completeness but not built in this app. */
export function comingSoon(feature: string) {
  toast(`${feature} is coming soon`);
}

/** Share the app link (native share sheet, else copy to clipboard). */
export async function shareApp() {
  const url = typeof window !== "undefined" ? window.location.origin : "";
  const text = `Try ${BRAND.name} for quick UPI-style payments`;
  try {
    if (navigator.share) {
      await navigator.share({ title: BRAND.name, text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text}: ${url}`);
    toast.success("Invite link copied");
  } catch {
    /* user cancelled the share sheet */
  }
}
