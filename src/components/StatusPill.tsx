import { statusMeta } from '@/lib/types'
import { cn } from '@/lib/cn'

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const meta = statusMeta(status)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-[3px] text-[9.5px] font-medium uppercase leading-[1.6] tracking-[0.16em]',
        className,
      )}
      style={{
        color: meta.color,
        borderColor: `color-mix(in oklab, ${meta.color} 28%, transparent)`,
        backgroundColor: `color-mix(in oklab, ${meta.color} 8%, transparent)`,
      }}
    >
      <span className="size-[4px] shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  )
}
