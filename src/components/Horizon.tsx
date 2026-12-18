/**
 * Layered mountain ridges at the foot of the page — the horizon the sun rises from.
 * Purely decorative: aria-hidden, no pointer events.
 */
export function Horizon() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[52vh] min-h-[300px] select-none">
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mirai-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c0c0a" stopOpacity="1" />
            <stop offset="55%" stopColor="#0c0c0a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0c0c0a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="mirai-sun-haze" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#d8412b" stopOpacity="0.16" />
            <stop offset="70%" stopColor="#d8412b" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#d8412b" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="1010" cy="268" r="190" fill="url(#mirai-sun-haze)" />
        <circle cx="1010" cy="268" r="96" fill="#d8412b" opacity="0.07" />

        {/* far ridge */}
        <path
          d="M0 520V330c90 0 150-30 220-58 80-32 140-76 210-76s110 54 180 76c80 25 130-32 200-58 70-26 130-64 200-64s110 56 180 82c70 26 140 12 250 0v288Z"
          fill="#191813"
          opacity="0.75"
        />
        {/* middle ridge */}
        <path
          d="M0 520V400c80-8 140-48 210-56 80-9 120-44 190-44s120 44 190 68 120-16 190-28c80-14 130-44 200-40s110 36 180 52c80 18 170 6 280-6v174Z"
          fill="#131210"
          opacity="0.9"
        />
        {/* near ridge */}
        <path
          d="M0 520V452c100-8 170-32 250-38 90-7 150 16 230 22 90 7 140-24 220-30 90-7 140 18 220 24 90 7 160-12 240-16 90-4 180 14 280 22v84Z"
          fill="#0e0e0c"
        />
        <rect x="0" y="0" width="1440" height="220" fill="url(#mirai-mist)" opacity="0.85" />
      </svg>
    </div>
  )
}
