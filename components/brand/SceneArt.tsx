import { cn } from "@/lib/utils";

const STARS = [
  [40, 22], [92, 48], [150, 18], [210, 40], [262, 14], [318, 34], [366, 20], [120, 70], [300, 66], [20, 60], [236, 76], [180, 58],
];

function Stars() {
  return (
    <g style={{ opacity: "var(--scene-star)" as unknown as number }} fill="#fff">
      {STARS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} />
      ))}
      <path d="M335 52 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" />
    </g>
  );
}

/** Home header: night/day sky behind the search bar, with a low sun, hills and a gateway on the right. */
function HomeScene() {
  return (
    <svg viewBox="0 0 412 236" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky-home" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--scene-sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--scene-sky-bottom)" }} />
        </linearGradient>
        <radialGradient id="glow-home" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--scene-orb)", stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: "var(--scene-orb)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <rect width="412" height="236" fill="url(#sky-home)" />
      <g transform="translate(0 70)">
        <Stars />
      </g>
      <circle cx="272" cy="196" r="46" fill="url(#glow-home)" />
      <circle cx="272" cy="200" r="22" style={{ fill: "var(--scene-orb)" }} />
      <g style={{ fill: "var(--scene-cloud)" }}>
        <path d="M296 214 a16 16 0 0 1 30 -8 a13 13 0 0 1 22 5 a11 11 0 0 1 20 3 z" />
        <path d="M188 150 a12 12 0 0 1 22 -4 a9 9 0 0 1 15 6 z" opacity="0.6" />
      </g>
      <g style={{ fill: "var(--scene-building)" }}>
        <path fillRule="evenodd" d="M350 236 V164 H388 V236 H376 V202 A7 7 0 0 0 362 202 V236 Z" />
        <rect x="344" y="156" width="50" height="9" rx="1.5" />
        <rect x="353" y="149" width="32" height="8" rx="1.5" />
        <rect x="364" y="142" width="10" height="8" rx="1.5" />
        <rect x="344" y="174" width="50" height="3" opacity="0.6" />
      </g>
      <path d="M176 236 C214 210 258 198 304 210 C330 217 352 228 364 236 Z" style={{ fill: "var(--scene-hill-1)" }} />
      <path d="M212 236 C240 220 276 216 308 226 L322 236 Z" style={{ fill: "var(--scene-hill-warm)" }} />
      <path d="M0 236 V222 C40 214 92 218 132 236 Z" style={{ fill: "var(--scene-hill-3)" }} />
      <path d="M384 236 C392 226 402 222 412 222 V236 Z" style={{ fill: "var(--scene-hill-2)" }} />
    </svg>
  );
}

/**
 * Original decorative header art. Colours come from CSS variables so it
 * switches between a day scene and a night scene with the theme.
 * Variants: home (sun, hills, gateway), money (bar chart), you (tree).
 */
export function SceneArt({ variant = "home", className }: { variant?: "home" | "money" | "you"; className?: string }) {
  if (variant === "home") return <HomeScene />;
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={cn("absolute inset-0 h-full w-full", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: variant === "you" ? "var(--scene-warm-top)" : "var(--scene-sky-top)" }} />
          <stop offset="1" style={{ stopColor: variant === "you" ? "var(--scene-warm-bottom)" : "var(--scene-sky-bottom)" }} />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill={`url(#sky-${variant})`} />
      <Stars />
      {variant === "money" ? (
        <path d="M150 40 a14 14 0 1 0 12 22 a11 11 0 1 1 -12 -22 z" style={{ fill: "var(--scene-orb)" }} />
      ) : (
        <circle cx="88" cy="46" r="16" style={{ fill: "var(--scene-orb)" }} />
      )}
      <g style={{ fill: "var(--scene-cloud)" }}>
        <path d="M250 90 a22 22 0 0 1 42 -8 a18 18 0 0 1 30 14 h-72 z" opacity="0.9" />
        <path d="M20 60 a16 16 0 0 1 30 -6 a13 13 0 0 1 22 10 h-52 z" opacity="0.7" />
      </g>
      {variant === "money" && (
        <g opacity="0.95">
          <rect x="250" y="104" width="18" height="56" style={{ fill: "var(--scene-cloud)" }} />
          <rect x="272" y="90" width="18" height="70" style={{ fill: "var(--scene-bar)" }} />
          <rect x="294" y="70" width="18" height="90" style={{ fill: "var(--scene-cloud)" }} />
          <rect x="316" y="46" width="18" height="114" style={{ fill: "var(--scene-bar)" }} />
          <rect x="338" y="62" width="18" height="98" style={{ fill: "var(--scene-hill-3)" }} />
        </g>
      )}
      <path d="M0 150 C 70 110, 140 120, 210 145 S 340 120, 400 135 V200 H0 Z" style={{ fill: "var(--scene-hill-1)" }} />
      <path d="M0 170 C 90 140, 170 150, 250 168 S 360 150, 400 160 V200 H0 Z" style={{ fill: "var(--scene-hill-2)" }} />
      <path d="M0 188 C 120 172, 220 176, 300 186 S 380 180, 400 184 V200 H0 Z" style={{ fill: "var(--scene-hill-3)" }} />
      {variant === "you" && (
        <g>
          <rect x="352" y="118" width="5" height="26" fill="#6d4c2f" />
          <ellipse cx="354.5" cy="108" rx="15" ry="20" style={{ fill: "var(--scene-hill-3)" }} />
        </g>
      )}
    </svg>
  );
}
