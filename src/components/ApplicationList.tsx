import { AlertCircle, ArrowUpRight, Pencil, Trash2 } from 'lucide-react'
import { StatusPill } from './StatusPill'
import { Button } from '@/components/ui/button'
import type { Application } from '@/lib/types'
import { formatDateShort, initials, relativeDays } from '@/lib/format'
import { cn } from '@/lib/cn'

interface ApplicationListProps {
  applications: Application[]
  loading: boolean
  error: string | null
  totalRecords: number
  isFiltered: boolean
  query: string
  onRetry: () => void
  onAdd: () => void
  onClearFilters: () => void
  onOpen: (application: Application) => void
  onEdit: (application: Application) => void
  onDelete: (application: Application) => void
}

export function ApplicationList({
  applications,
  loading,
  error,
  totalRecords,
  isFiltered,
  query,
  onRetry,
  onAdd,
  onClearFilters,
  onOpen,
  onEdit,
  onDelete,
}: ApplicationListProps) {
  if (loading) {
    return (
      <div className="border border-hair">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex items-center gap-4 border-b border-hair px-5 py-5 last:border-b-0">
            <div className="size-10 animate-pulse bg-white/[0.04]" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 animate-pulse bg-white/[0.05]" />
              <div className="h-2.5 w-24 animate-pulse bg-white/[0.03]" />
            </div>
            <div className="hidden h-3 w-20 animate-pulse bg-white/[0.04] sm:block" />
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center border border-sun/25 bg-sun/[0.04] px-6 py-12 text-center">
        <AlertCircle size={18} strokeWidth={1.5} className="text-sun" />
        <p className="mt-3 font-serif text-[22px] text-paper">The records could not be loaded</p>
        <p className="mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">{error}</p>
        <Button
          type="button"
          onClick={onRetry}
          className="mt-5 h-9 rounded-sm bg-paper px-4 text-[12px] font-medium text-[#101010] hover:bg-white"
        >
          Try again
        </Button>
      </div>
    )
  }

  if (totalRecords === 0) {
    return (
      <div className="relative overflow-hidden border border-hair px-6 py-16 text-center">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-[0.55]" aria-hidden="true">
          <svg viewBox="0 0 600 120" className="h-[110px] w-full" preserveAspectRatio="none">
            <path d="M0 120V78c70-6 110-26 170-30 60-4 96 22 156 20 60-2 96-30 156-28 60 2 96 26 118 32v48Z" fill="#15140f" />
            <path d="M0 120V98c80-4 120-16 180-18 70-2 110 12 170 12 60 0 96-14 156-12 50 2 74 10 94 14v26Z" fill="#0f0f0c" />
          </svg>
        </div>
        <div className="relative">
          <p className="font-jp text-[13px] tracking-[0.5em] text-sun/70">未来</p>
          <p className="mt-4 font-serif text-[26px] leading-tight text-paper sm:text-[30px]">The page is still blank</p>
          <p className="mx-auto mt-2.5 max-w-[340px] text-[12.5px] leading-relaxed text-muted-foreground">
            Add your first application and the picture starts to form — stages, salaries, and every note worth keeping.
          </p>
          <Button
            type="button"
            onClick={onAdd}
            className="mt-6 h-10 rounded-sm bg-sun px-5 text-[12.5px] font-medium text-primary-foreground transition-colors hover:bg-[#e04a2f]"
          >
            Add an application
          </Button>
        </div>
      </div>
    )
  }

  if (applications.length === 0) {
    return (
      <div className="border border-hair px-6 py-14 text-center">
        <p className="font-serif text-[24px] leading-tight text-paper">Nothing matches</p>
        <p className="mx-auto mt-2 max-w-[360px] text-[12.5px] leading-relaxed text-muted-foreground">
          {query.trim()
            ? `No application matches “${query.trim()}”${isFiltered ? ' in this stage' : ''}. Try a different word or stage.`
            : 'No applications sit in this stage yet.'}
        </p>
        <Button
          type="button"
          variant="ghost"
          onClick={onClearFilters}
          className="mt-5 h-9 rounded-sm border border-hair-strong px-4 text-[12px] text-paper hover:bg-white/5"
        >
          Clear search & filters
        </Button>
      </div>
    )
  }

  return (
    <div className="border border-hair">
      <div className="hidden items-center gap-4 border-b border-hair px-5 py-2.5 md:grid md:grid-cols-[40px_minmax(0,1fr)_120px_110px_150px_92px]">
        <span />
        <span className="eyebrow">Company · Role</span>
        <span className="eyebrow">Stage</span>
        <span className="eyebrow">Applied</span>
        <span className="eyebrow text-right">Salary</span>
        <span />
      </div>

      <ul className="divide-y divide-[var(--hair)]">
        {applications.map((application, index) => (
          <li
            key={application.id}
            className="group relative animate-rise"
            style={{ animationDelay: `${Math.min(index, 12) * 32}ms` }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 bg-sun transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-within:scale-y-100"
            />
            <div
              role="button"
              tabIndex={0}
              aria-label={`View ${application.company}, ${application.role}`}
              onClick={() => onOpen(application)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onOpen(application)
                }
              }}
              className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-white/[0.022] focus-visible:bg-white/[0.03] focus-visible:outline-none sm:px-5 md:grid-cols-[40px_minmax(0,1fr)_120px_110px_150px_92px]"
            >
              <span className="grid size-9 place-items-center border border-hair font-serif text-[13px] text-paper/65 transition-colors group-hover:border-hair-strong group-hover:text-paper sm:size-10 sm:text-[14px]">
                {initials(application.company)}
              </span>

              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium leading-snug tracking-[-0.01em] text-paper">
                  {application.company}
                </p>
                <p className="mt-0.5 truncate text-[12px] leading-snug text-muted-foreground">{application.role}</p>
              </div>

              <div className="hidden md:block">
                <StatusPill status={application.status} />
              </div>

              <div className="hidden md:block">
                <p className="text-[12px] tabular text-paper/75">{formatDateShort(application.appliedDate)}</p>
                <p className="mt-0.5 text-[10.5px] text-muted-foreground/45">{relativeDays(application.appliedDate)}</p>
              </div>

              <div className="hidden text-right lg:block">
                <p className="truncate text-[12px] tabular text-paper/70">{application.salary || '—'}</p>
              </div>

              <div className="flex items-center justify-end gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Open job posting for ${application.company}`}
                    className="hidden size-8 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper md:grid"
                  >
                    <ArrowUpRight size={14} strokeWidth={1.6} />
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onEdit(application)
                  }}
                  aria-label={`Edit ${application.company}`}
                  className="grid size-8 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-paper"
                >
                  <Pencil size={13.5} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onDelete(application)
                  }}
                  aria-label={`Delete ${application.company}`}
                  className={cn(
                    'grid size-8 place-items-center rounded-sm text-muted-foreground transition-colors',
                    'hover:bg-sun/10 hover:text-sun',
                  )}
                >
                  <Trash2 size={13.5} strokeWidth={1.6} />
                </button>
              </div>

              <div className="col-span-2 col-start-2 flex min-w-0 items-center gap-2.5 md:hidden">
                <StatusPill status={application.status} />
                <span className="whitespace-nowrap text-[10.5px] tabular text-muted-foreground/60">
                  {formatDateShort(application.appliedDate)}
                </span>
                {application.salary ? (
                  <span className="truncate text-[10.5px] text-muted-foreground/50">· {application.salary}</span>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
