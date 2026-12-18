import { useEffect, useMemo, useState } from 'react'
import { STATUS_LIST, type Status } from '@/lib/types'

const RADIUS = 74
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const GAP = 5

interface Segment {
  status: Status
  label: string
  color: string
  count: number
  length: number
  offset: number
}

interface StatusDonutProps {
  counts: Record<Status, number>
  total: number
  hovered: Status | null
  onHover: (status: Status | null) => void
}

export function StatusDonut({ counts, total, hovered, onHover }: StatusDonutProps) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const segments = useMemo<Segment[]>(() => {
    if (total === 0) return []
    let cursor = 0
    return STATUS_LIST.flatMap((meta) => {
      const count = counts[meta.value] ?? 0
      if (count === 0) return []
      const span = (count / total) * CIRCUMFERENCE
      const length = Math.max(span - GAP, 1.5)
      const segment: Segment = {
        status: meta.value,
        label: meta.label,
        color: meta.color,
        count,
        length,
        offset: cursor,
      }
      cursor += span
      return [segment]
    })
  }, [counts, total])

  const active = hovered ? STATUS_LIST.find((meta) => meta.value === hovered) : null
  const activeCount = hovered ? counts[hovered] ?? 0 : 0

  return (
    <div className="relative mx-auto w-full max-w-[248px]">
      <svg viewBox="0 0 200 200" className="h-auto w-full" role="img" aria-label={`Status distribution across ${total} applications`}>
        <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="rgba(242,237,227,0.055)" strokeWidth="10" />
        <g transform="rotate(-90 100 100)">
          {segments.map((segment, index) => {
            const dim = hovered !== null && hovered !== segment.status
            return (
              <circle
                key={segment.status}
                cx="100"
                cy="100"
                r={RADIUS}
                fill="none"
                stroke={segment.color}
                strokeWidth={hovered === segment.status ? 13 : 10}
                strokeLinecap="butt"
                strokeDasharray={ready ? `${segment.length} ${CIRCUMFERENCE - segment.length}` : `0 ${CIRCUMFERENCE}`}
                strokeDashoffset={-segment.offset}
                opacity={dim ? 0.26 : 1}
                style={{
                  transition:
                    'stroke-dasharray 900ms cubic-bezier(0.16,1,0.3,1), stroke-width 220ms ease, opacity 220ms ease',
                  transitionDelay: ready ? '0ms' : `${index * 80}ms`,
                  cursor: 'pointer',
                }}
                onMouseEnter={() => onHover(segment.status)}
                onMouseLeave={() => onHover(null)}
              />
            )
          })}
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        {active ? (
          <div key={active.value} className="animate-fade-in">
            <p className="font-serif text-[42px] leading-none tabular text-paper">{activeCount}</p>
            <p className="mt-2 text-[10px] uppercase tracking-[0.24em]" style={{ color: active.color }}>
              {active.label}
            </p>
            <p className="mt-1 font-jp text-[11px] text-muted-foreground">{active.jp}</p>
          </div>
        ) : (
          <div className="animate-fade-in">
            <p className="font-serif text-[52px] leading-none tabular text-paper">{total}</p>
            <p className="mt-2 text-[9.5px] uppercase tracking-[0.26em] text-muted-foreground">
              {total === 1 ? 'application' : 'applications'}
            </p>
            <p className="mt-1 font-jp text-[11px] tracking-[0.3em] text-muted-foreground/60">応募</p>
          </div>
        )}
      </div>
    </div>
  )
}
