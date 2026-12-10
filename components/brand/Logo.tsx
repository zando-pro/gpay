import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * Original "Z and O Pay" mark: a blue tile with a white Z stroke and a
 * green O ring. Not derived from any third-party logo.
 */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={`${BRAND.name} logo`}
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="zop-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2B7DEB" />
          <stop offset="1" stopColor="#1557B0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#zop-tile)" />
      <path
        d="M15 17h24L15 45h20"
        fill="none"
        stroke="#fff"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="44.5" cy="42" r="9" fill="none" stroke="#5BD68A" strokeWidth="5.5" />
    </svg>
  );
}

export function Logo({ size = 28, className, showText = true }: { size?: number; className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark size={size} />
      {showText && (
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Z <span className="font-normal text-muted-foreground">and</span> O{" "}
          <span className="text-primary">Pay</span>
        </span>
      )}
    </span>
  );
}

/** Raw SVG markup (used for the QR centre image and icon generation). */
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B7DEB"/><stop offset="1" stop-color="#1557B0"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><path d="M15 17h24L15 45h20" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="44.5" cy="42" r="9" fill="none" stroke="#5BD68A" stroke-width="5.5"/></svg>`;

export const LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;
