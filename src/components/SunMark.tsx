import { useId } from 'react'

/**
 * The Mirai mark: a vermilion sun rising over a hairline horizon.
 * `currentColor` drives the sun so it can sit on any surface.
 */
export function SunMark({ size = 26, className }: { size?: number; className?: string }) {
  const raw = useId()
  const maskId = `sun-mask-${raw.replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="28" height="28">
          <rect x="0" y="0" width="28" height="17.4" fill="white" />
        </mask>
      </defs>
      <circle cx="14" cy="14" r="8" fill="currentColor" mask={`url(#${maskId})`} />
      <line x1="1" y1="17.4" x2="27" y2="17.4" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.9" />
    </svg>
  )
}
