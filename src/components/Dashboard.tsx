import { useState } from 'react'
import { StatusDonut } from './StatusDonut'
import { ACTIVE_STATUSES, STATUS_LIST, type Status } from '@/lib/types'
import { cn } from '@/lib/cn'

interface DashboardProps {
  counts: Record<Status, number>
  total: number
  activeFilter: Status | 'all'
  onFilter: (status: Status | 'all') => void
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0">
      <p className="eyebrow">{label}</p>
      <p className="mt-2.5 font-serif text-[32px] leading-none tabular text-paper sm:text-[36px]">{value}</p>
      <p className="mt-1.5 truncate text-[11px] text-muted-foreground/80">{note}</p>
    </div>
  )
}

export function Dashboard({ counts, total, activeFilter, onFilter }: DashboardProps) {
  const [hovered, setHovered] = useState<Status | null>(null)

  const active = ACTIVE_STATUSES.reduce((sum, status) => sum + (counts[status] ?? 0), 0)
  const progressed = total - (counts.applied ?? 0)
  const responseRate = total === 0 ? '—' : `${Math.round((progressed / total) * 100)}%`

  return (
    <section
      aria-label="Application overview"
      className="relative overflow-hidden border border-hair bg-[#101010]/70 backdrop-blur-[1px]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-hair px-5 py-3 sm:px-7">
        <p className="eyebrow">Overview</p>
        <p className="text-[11px] tabular text-muted-foreground/80">
          {total} {total === 1 ? 'record' : 'records'} · {active} active
        </p>
      </div>

      <div className="grid md:grid-cols-[minmax(0,300px)_1px_minmax(0,1fr)]">
        <div className="flex flex-col items-center justify-center px-5 py-7 sm:px-7">
          <StatusDonut counts={counts} total={total} hovered={hovered} onHover={setHovered} />
          <p className="mt-7 font-jp text-[10px] tracking-[0.34em] text-muted-foreground/30" aria-hidden="true">
            応募から内定まで
          </p>
        </div>

        <div className="hidden bg-hair md:block" aria-hidden="true" />

        <div className="flex flex-col justify-center gap-7 border-t border-hair px-5 py-7 sm:px-7 md:border-t-0">
          <div className="grid grid-cols-2 gap-x-6 gap-y-7">
            <Stat label="Active" value={String(active)} note="awaiting a reply" />
            <Stat label="Interviews" value={String(counts.interview ?? 0)} note="in conversation" />
            <Stat label="Offers" value={String(counts.offer ?? 0)} note={(counts.offer ?? 0) > 0 ? 'on the table' : 'none yet'} />
            <Stat label="Response rate" value={responseRate} note="past first screening" />
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <p className="eyebrow">By stage</p>
              <p className="text-[10px] text-muted-foreground/50">select to filter</p>
            </div>
            <ul className="divide-y divide-[var(--hair)] border-y border-hair">
              {STATUS_LIST.map((meta) => {
                const count = counts[meta.value] ?? 0
                const percent = total === 0 ? 0 : Math.round((count / total) * 100)
                const isSelected = activeFilter === meta.value
                return (
                  <li key={meta.value}>
                    <button
                      type="button"
                      onClick={() => onFilter(isSelected ? 'all' : meta.value)}
                      onMouseEnter={() => setHovered(meta.value)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(meta.value)}
                      onBlur={() => setHovered(null)}
                      aria-pressed={isSelected}
                      className={cn(
                        'group flex w-full items-center gap-3 py-2 text-left transition-colors',
                        isSelected ? 'text-paper' : 'text-muted-foreground hover:text-paper',
                      )}
                    >
                      <span
                        className="size-[6px] shrink-0 rounded-full transition-transform group-hover:scale-125"
                        style={{ backgroundColor: meta.color, opacity: count === 0 ? 0.35 : 1 }}
                      />
                      <span className="text-[12.5px] tracking-tight">{meta.label}</span>
                      <span className="font-jp text-[10px] text-muted-foreground/40">{meta.jp}</span>
                      <span className="ml-auto tabular text-[12px] text-paper/85">{count}</span>
                      <span className="w-9 text-right tabular text-[10.5px] text-muted-foreground/50">{percent}%</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
