/**
 * Original decorative illustrations used in place of the reference kit's artwork.
 * Simple flat shapes only; nothing here is traced from third-party art.
 */
import { cn } from "@/lib/utils";

const STARS: [number, number, number][] = [
  [30, 30, 1], [70, 64, 0.8], [118, 22, 1.2], [160, 52, 0.8], [204, 18, 1], [246, 44, 0.9], [290, 16, 1.1],
  [332, 40, 0.8], [372, 24, 1], [96, 96, 0.7], [226, 84, 0.8], [356, 90, 0.7], [20, 110, 0.8], [180, 120, 0.6],
];

function Stars({ opacity = 0.85 }: { opacity?: number }) {
  return (
    <g fill="#fff" opacity={opacity}>
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Home hero: a phone with a banknote, coin stacks, a little house badge and sparkles. */
export function HeroLoanArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 150" className={cn("h-full w-full", className)} aria-hidden>
      <path d="M150 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#A6C6F8" />
      <path d="M18 92 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" fill="#6CD68C" />
      {/* phone */}
      <rect x="112" y="26" width="64" height="124" rx="12" fill="#3B4044" />
      <rect x="118" y="34" width="52" height="112" rx="8" fill="#E8EAED" />
      <rect x="124" y="44" width="40" height="40" rx="6" fill="#33A853" />
      <circle cx="144" cy="64" r="11" fill="#1E7E3E" />
      <path d="M140 64h8M144 60v8" stroke="#C1EFCE" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="124" y="92" width="40" height="6" rx="3" fill="#BDC1C6" />
      <rect x="124" y="104" width="28" height="6" rx="3" fill="#BDC1C6" />
      {/* banknote */}
      <g transform="rotate(-12 70 70)">
        <rect x="40" y="52" width="70" height="38" rx="5" fill="#F5BC48" />
        <rect x="46" y="58" width="58" height="26" rx="3" fill="none" stroke="#C88A12" strokeWidth="2" />
        <circle cx="75" cy="71" r="8" fill="#C88A12" />
        <path d="M72 67h6M72 70h6M73 70l4 5" stroke="#FFF4D6" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {/* coins */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx="88" cy={140 - i * 8} rx="18" ry="6" fill="#C88A12" />
          <ellipse cx="88" cy={137 - i * 8} rx="18" ry="6" fill="#F5BC48" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={`b${i}`}>
          <ellipse cx="52" cy={142 - i * 8} rx="14" ry="5" fill="#C88A12" />
          <ellipse cx="52" cy={139 - i * 8} rx="14" ry="5" fill="#F5BC48" />
        </g>
      ))}
      {/* house badge */}
      <rect x="62" y="6" width="34" height="30" rx="7" fill="#D3E3FD" />
      <path d="M70 22 l9-8 9 8 v8 h-18z" fill="#EA4335" />
      <rect x="76" y="24" width="6" height="6" fill="#D3E3FD" />
    </svg>
  );
}

/** Night landscape for the "You" header: rolling green hills and a tree. */
export function NightHillsArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 393 236" preserveAspectRatio="xMidYMax slice" className={cn("absolute inset-0 h-full w-full", className)} aria-hidden>
      <rect width="393" height="236" fill="#131313" />
      <Stars opacity={0.5} />
      <path d="M216 56 l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2z" fill="#9AA0A6" />
      <circle cx="262" cy="62" r="1.6" fill="#F5BC48" />
      <path d="M0 70 C60 40 110 44 170 66 C230 88 300 60 393 40 V236 H0 Z" fill="#1B241C" />
      <path d="M0 120 C70 96 150 92 230 108 C300 122 350 98 393 84 V236 H0 Z" fill="#26372A" />
      <path d="M150 140 C220 110 300 104 393 120 V236 H150 Z" fill="#33503A" />
      <path d="M0 186 C30 170 60 168 90 182 C110 192 120 212 118 236 H0 Z" fill="#2C4630" />
      <rect x="363" y="96" width="4" height="30" fill="#6D4C2F" />
      <ellipse cx="365" cy="92" rx="11" ry="16" fill="#3E7A4B" />
      <path d="M296 124 c4-10 8-10 12 0" stroke="#3E7A4B" strokeWidth="3" fill="none" />
    </svg>
  );
}

/** Night lake and mountains for the Money header. */
export function NightLakeArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 393 188" preserveAspectRatio="xMidYMax slice" className={cn("absolute inset-0 h-full w-full", className)} aria-hidden>
      <defs>
        <linearGradient id="lake-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1426" />
          <stop offset="1" stopColor="#1C3150" />
        </linearGradient>
      </defs>
      <rect width="393" height="188" fill="url(#lake-sky)" />
      <Stars opacity={0.7} />
      <path d="M110 10 a9 9 0 1 0 8 13 a7 7 0 1 1 -8 -13z" fill="#E8EAED" />
      <path d="M0 96 L60 64 L110 84 L170 50 L240 86 L300 60 L393 92 V120 H0 Z" fill="#1D3A4A" />
      <path d="M0 110 L80 86 L150 104 L230 80 L320 100 L393 90 V124 H0 Z" fill="#244B5A" />
      <rect y="112" width="393" height="76" fill="#123047" />
      <path d="M150 150 C200 140 250 142 300 156" stroke="#2B5A78" strokeWidth="3" fill="none" />
      <path d="M40 132 C80 128 110 128 140 134" stroke="#2B5A78" strokeWidth="2" fill="none" />
      <path d="M232 188 C246 160 290 150 340 160 C360 166 380 176 393 188 Z" fill="#2E3B32" />
      <path d="M214 188 C230 170 252 168 270 176 L280 188 Z" fill="#3D6B45" />
      {/* person sitting on the rock, looking at a phone */}
      <circle cx="292" cy="128" r="7" fill="#F2C9A0" />
      <path d="M284 136 h16 l4 22 h-24z" fill="#3949AB" />
      <path d="M280 158 h28 l6 8 h-38z" fill="#283593" />
      <rect x="282" y="140" width="6" height="9" rx="1.5" fill="#E8EAED" />
      <path d="M285 140 L250 112 L250 150 Z" fill="#A6C6F8" opacity="0.12" />
    </svg>
  );
}

/** Small night city with a phone and a lightning bolt: used on recharge banners. */
export function RechargeBannerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 132" className={cn("h-full w-full", className)} aria-hidden>
      <g fill="#fff" opacity="0.6">
        {[[20, 14], [44, 30], [70, 10], [96, 26], [150, 16], [160, 52], [12, 50], [130, 40]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="0.9" />
        ))}
      </g>
      <path d="M0 132 V92 h14 v-14 h16 v20 h12 v-30 h18 v40 h10 v-20 h14 v36 Z" fill="#1F2B5A" />
      <path d="M0 132 C40 104 100 98 170 112 V132 Z" fill="#2E7D32" />
      <path d="M58 132 L84 100 h16 L118 132 Z" fill="#F29900" opacity="0.8" />
      <rect x="92" y="18" width="46" height="80" rx="8" fill="#FEEFC3" stroke="#F29900" strokeWidth="2" />
      <rect x="100" y="44" width="30" height="4" rx="2" fill="#F5BC48" />
      <rect x="100" y="54" width="30" height="4" rx="2" fill="#F5BC48" />
      <rect x="100" y="64" width="20" height="4" rx="2" fill="#F5BC48" />
      <circle cx="115" cy="16" r="11" fill="#F29900" />
      <path d="M117 9 l-6 8 h5 l-2 7 6-9 h-5z" fill="#fff" />
      <circle cx="146" cy="40" r="9" fill="#D3E3FD" />
      <path d="M142 40h8M146 36v8" stroke="#0742A0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="152" cy="96" r="6" fill="#F2C9A0" />
      <path d="M144 104 h16 l3 28 h-22z" fill="#F5BC48" />
    </svg>
  );
}

/** Two friends with phones on a blue wave: invite / referral cards. */
export function InviteArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={cn("h-full w-full", className)} aria-hidden>
      <path d="M0 64 C30 50 50 30 120 20 V64 Z" fill="#0B57D0" />
      <path d="M40 64 C60 54 80 44 120 40 V64 Z" fill="#1A73E8" />
      <rect x="40" y="18" width="22" height="34" rx="4" fill="#E8EAED" />
      <circle cx="51" cy="30" r="6" fill="#F2C9A0" />
      <path d="M45 46 a6 6 0 0 1 12 0" fill="#EA4335" />
      <rect x="76" y="6" width="24" height="36" rx="4" fill="#E8EAED" />
      <circle cx="88" cy="18" r="6" fill="#8D5524" />
      <path d="M82 34 a6 6 0 0 1 12 0" fill="#F29900" />
      <path d="M66 12 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#F5BC48" />
    </svg>
  );
}

/** Rewards header strip: hills, a cloud, little houses and floating cards. */
export function RewardsHeaderArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 393 120" preserveAspectRatio="xMidYMax slice" className={cn("absolute inset-0 h-full w-full", className)} aria-hidden>
      <rect width="393" height="120" fill="#131313" />
      <rect x="-10" y="70" width="40" height="34" rx="4" fill="#EA4335" transform="rotate(-14 10 87)" />
      <rect x="36" y="60" width="22" height="30" rx="2" fill="#F29900" />
      <rect x="40" y="66" width="5" height="5" fill="#FEEFC3" />
      <rect x="49" y="66" width="5" height="5" fill="#FEEFC3" />
      <path d="M0 120 C60 86 130 84 200 104 C240 114 260 120 270 120 Z" fill="#7CB342" />
      <path d="M200 120 C250 92 320 88 393 100 V120 Z" fill="#9CCC65" />
      <circle cx="160" cy="84" r="20" fill="#3C4043" />
      <circle cx="182" cy="76" r="16" fill="#3C4043" />
      <circle cx="200" cy="88" r="14" fill="#3C4043" />
      {[148, 160, 172].map((x) => (
        <g key={x}>
          <rect x={x - 1} y="104" width="2" height="8" fill="#5D4037" />
          <ellipse cx={x} cy="100" rx="5" ry="7" fill="#AED581" />
        </g>
      ))}
      <rect x="264" y="28" width="62" height="40" rx="6" fill="#F5BC48" transform="rotate(-10 295 48)" />
      <rect x="320" y="40" width="62" height="40" rx="6" fill="#4FC3F7" transform="rotate(8 351 60)" />
      <rect x="350" y="20" width="50" height="34" rx="6" fill="#26A69A" transform="rotate(16 375 37)" />
    </svg>
  );
}

/** Repeating confetti pattern used on unscratched reward cards. */
export function RewardPattern({ tone = "blue", className }: { tone?: "blue" | "orange"; className?: string }) {
  const fg = tone === "blue" ? "#2563C9" : "#C46A00";
  const bg = tone === "blue" ? "#4285F4" : "#F9A825";
  return (
    <svg viewBox="0 0 172 172" preserveAspectRatio="xMidYMid slice" className={cn("h-full w-full", className)} aria-hidden>
      <rect width="172" height="172" fill={bg} />
      <g fill={fg} stroke={fg} strokeWidth="5" strokeLinecap="round">
        <circle cx="24" cy="22" r="4" stroke="none" />
        <path d="M60 30 a8 8 0 0 1 12 6" fill="none" />
        <circle cx="96" cy="26" r="11" stroke="none" />
        <path d="M90 38 l-4 18 10-6 10 6 -4-18" stroke="none" />
        <rect x="128" y="18" width="30" height="18" rx="3" stroke="none" transform="rotate(-12 143 27)" />
        <path d="M18 70 h20 M28 60 v20 M21 63 l14 14 M35 63 l-14 14" strokeWidth="4" />
        <circle cx="70" cy="76" r="4" stroke="none" />
        <path d="M110 78 l4 6 -4 6 -4 -6z" stroke="none" />
        <path d="M140 66 a8 8 0 0 1 12 6" fill="none" />
        <path d="M24 120 h22 l-3 14 h-16z M30 134 v8 M24 144 h12" fill="none" strokeWidth="4" />
        <circle cx="74" cy="118" r="4" stroke="none" />
        <rect x="104" y="108" width="34" height="40" rx="4" stroke="none" transform="rotate(16 121 128)" />
        <path d="M60 150 a8 8 0 0 0 12 6" fill="none" />
        <circle cx="152" cy="150" r="4" stroke="none" />
      </g>
    </svg>
  );
}
