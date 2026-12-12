import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { LOGO_DATA_URI } from "./logo-data-uri";

/**
 * Google Pay mark: the interlocking four-colour ribbon.
 * Served from public/brand/gpay-logo.png (transparent background).
 */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/gpay-logo.png"
      width={size}
      height={size}
      alt={`${BRAND.name} logo`}
      className={cn("shrink-0", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function Logo({ size = 28, className, showText = true }: { size?: number; className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark size={size} />
      {showText && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Google <span className="font-normal text-muted-foreground">Pay</span>
        </span>
      )}
    </span>
  );
}

export { LOGO_DATA_URI };
