import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Loader2, Plus, Search, X } from 'lucide-react'
import { Horizon } from '@/components/Horizon'
import { SunMark } from '@/components/SunMark'
import { Dashboard } from '@/components/Dashboard'
import { ApplicationList } from '@/components/ApplicationList'
import { ApplicationForm } from '@/components/ApplicationForm'
import { ApplicationDetail } from '@/components/ApplicationDetail'
import { DeleteDialog } from '@/components/DeleteDialog'
import { ToastProvider, useToast } from '@/components/Toaster'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { createApplication, deleteApplication, listApplications, updateApplication } from '@/lib/api'
import {
  SORT_OPTIONS,
  STATUS_LIST,
  STATUS_META,
  statusRank,
  type Application,
  type ApplicationInput,
  type SortKey,
  type Status,
} from '@/lib/types'
import { formatJapaneseToday, pluralise } from '@/lib/format'
import { cn } from '@/lib/cn'

function byAppliedDateDesc(a: Application, b: Application) {
  return new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
}

function isTypingTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null
  if (!element) return false
  const tag = element.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable
}

function MiraiApp() {
  const { toast } = useToast()
  const searchRef = useRef<HTMLInputElement>(null)

  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('recent')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Application | null>(null)
  const [detail, setDetail] = useState<Application | null>(null)
  const [deleting, setDeleting] = useState<Application | null>(null)
  const [deletePending, setDeletePending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const items = await listApplications()
      setApplications([...items].sort(byAppliedDateDesc))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong while loading your applications.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/' && !isTypingTarget(event.target)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const counts = useMemo(() => {
    const base = {
      applied: 0,
      assessment: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    } satisfies Record<Status, number>
    for (const application of applications) {
      if (application.status in base) base[application.status] += 1
    }
    return base
  }, [applications])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = applications.filter((application) => {
      if (statusFilter !== 'all' && application.status !== statusFilter) return false
      if (!needle) return true
      const haystack = [
        application.company,
        application.role,
        application.salary ?? '',
        application.notes ?? '',
        STATUS_META[application.status].label,
      ]
      return haystack.some((value) => value.toLowerCase().includes(needle))
    })

    return filtered.sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime()
        case 'company':
          return a.company.localeCompare(b.company, undefined, { sensitivity: 'base' })
        case 'status':
          return statusRank(a.status) - statusRank(b.status) || byAppliedDateDesc(a, b)
        default:
          return byAppliedDateDesc(a, b)
      }
    })
  }, [applications, query, statusFilter, sort])

  const isFiltered = statusFilter !== 'all' || query.trim().length > 0
  const total = applications.length

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(application: Application) {
    setDetail(null)
    setEditing(application)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
  }

  async function handleSave(input: ApplicationInput) {
    if (editing) {
      const updated = await updateApplication(editing.id, input)
      setApplications((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      toast({ title: 'Changes saved', description: `${updated.company} — ${updated.role}` })
    } else {
      const created = await createApplication(input)
      setApplications((current) => [created, ...current])
      toast({ title: 'Application added', description: `${created.company} — ${created.role}` })
    }
    closeForm()
  }

  async function confirmDelete() {
    if (!deleting) return
    const target = deleting
    setDeletePending(true)
    try {
      await deleteApplication(target.id)
      setApplications((current) => current.filter((item) => item.id !== target.id))
      setDetail((current) => (current?.id === target.id ? null : current))
      setDeleting(null)
      toast({ title: 'Application removed', description: `${target.company} — ${target.role}`, variant: 'info' })
    } catch (caught) {
      toast({
        title: 'Could not delete',
        description: caught instanceof Error ? caught.message : 'Please try again.',
        variant: 'error',
      })
    } finally {
      setDeletePending(false)
    }
  }

  function clearFilters() {
    setQuery('')
    setStatusFilter('all')
  }

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 z-0 grain-overlay" aria-hidden="true" />
      <Horizon />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 border-b border-hair bg-[#0c0c0a]/80 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <SunMark size={24} className="shrink-0 text-sun" />
              <div className="flex items-baseline gap-2.5">
                <span className="font-jp text-[18px] leading-none tracking-[0.16em] text-paper">未来</span>
                <span className="hidden text-[9.5px] uppercase tracking-[0.42em] text-muted-foreground sm:inline">
                  Mirai
                </span>
              </div>
              <span className="mx-1 hidden h-3.5 w-px bg-hair-strong sm:block" aria-hidden="true" />
              <span className="hidden text-[11px] text-muted-foreground/70 sm:block">Job application tracker</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden font-jp text-[11px] tracking-[0.08em] text-muted-foreground/55 lg:block">
                {formatJapaneseToday()}
              </span>
              <Button
                type="button"
                onClick={openCreate}
                className="group h-9 gap-1.5 rounded-sm bg-sun px-3.5 text-[12px] font-medium text-primary-foreground transition-all hover:bg-[#e04a2f] sm:px-4"
              >
                <Plus size={14} strokeWidth={2} className="transition-transform group-hover:rotate-90" />
                <span className="hidden sm:inline">New application</span>
                <span className="sm:hidden">New</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="flex-1">
          <section className="mx-auto w-full max-w-6xl px-5 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
            <div className="flex items-start justify-between gap-10">
              <div className="animate-rise">
                <p className="flex items-center gap-3 text-[9.5px] uppercase tracking-[0.36em] text-muted-foreground">
                  <span className="h-px w-7 bg-sun/70" aria-hidden="true" />
                  未来 · Your ledger
                </p>
                <h1 className="mt-5 max-w-[20ch] font-serif text-[38px] leading-[1.02] tracking-[-0.025em] text-paper sm:text-[56px] lg:text-[64px]">
                  Track your applications.
                  <br />
                  <span className="italic text-paper/90">Shape your future.</span>
                </h1>
                <p className="mt-5 max-w-[48ch] text-[13px] leading-[1.8] text-muted-foreground sm:text-[13.5px]">
                  Every role you reach for, kept in one quiet place — the stage it sits at, what it pays, and the notes
                  worth remembering when they call.
                </p>
              </div>

              <div className="hidden shrink-0 pt-2 md:block" aria-hidden="true">
                <p className="vertical-jp h-[168px] font-jp text-[11px] leading-none text-muted-foreground/45">
                  未来への一歩
                </p>
              </div>
            </div>
          </section>

          <section className="mx-auto mt-10 w-full max-w-6xl px-5 sm:mt-14 sm:px-8">
            <Dashboard counts={counts} total={total} activeFilter={statusFilter} onFilter={setStatusFilter} />
          </section>

          <section className="mx-auto mt-10 w-full max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 border-t border-hair pt-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative min-w-0 flex-1 sm:max-w-[380px]">
                  <Search
                    size={14}
                    strokeWidth={1.6}
                    className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground/45"
                  />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search company, role, notes…"
                    aria-label="Search applications"
                    className="h-10 w-full border-b border-hair-strong bg-transparent pl-6 pr-14 text-[13px] text-paper transition-colors placeholder:text-muted-foreground/35 focus:border-sun/70 focus:outline-none"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('')
                        searchRef.current?.focus()
                      }}
                      aria-label="Clear search"
                      className="absolute right-0 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground/60 transition-colors hover:bg-white/5 hover:text-paper"
                    >
                      <X size={13} strokeWidth={1.8} />
                    </button>
                  ) : (
                    <kbd className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 border border-hair px-1.5 py-0.5 text-[9.5px] text-muted-foreground/40 sm:block">
                      /
                    </kbd>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="text-[11px] tabular text-muted-foreground/55">
                    {visible.length} of {total} {pluralise(total, 'record')}
                  </span>
                  <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
                    <SelectTrigger
                      aria-label="Sort applications"
                      className="h-9 w-[164px] justify-between rounded-sm border-hair bg-transparent px-3 text-[11.5px] text-paper/85 transition-colors hover:border-hair-strong focus:ring-1 focus:ring-sun/30"
                    >
                      <span className="truncate">{SORT_OPTIONS.find((option) => option.value === sort)?.label}</span>
                    </SelectTrigger>
                    <SelectContent className="rounded-sm border-hair-strong bg-[#15150f] p-1">
                      {SORT_OPTIONS.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className={cn(
                            'rounded-sm px-2.5 py-1.5 text-[12px] hover:bg-white/[0.06]',
                            sort === option.value ? 'text-paper' : 'text-muted-foreground',
                          )}
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <FilterChip active={statusFilter === 'all'} onClick={() => setStatusFilter('all')} label="All" count={total} />
                {STATUS_LIST.map((meta) => (
                  <FilterChip
                    key={meta.value}
                    active={statusFilter === meta.value}
                    onClick={() => setStatusFilter(statusFilter === meta.value ? 'all' : meta.value)}
                    label={meta.label}
                    count={counts[meta.value]}
                    color={meta.color}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 pb-16">
              <ApplicationList
                applications={visible}
                loading={loading}
                error={error}
                totalRecords={total}
                isFiltered={statusFilter !== 'all'}
                query={query}
                onRetry={() => void load()}
                onAdd={openCreate}
                onClearFilters={clearFilters}
                onOpen={setDetail}
                onEdit={openEdit}
                onDelete={setDeleting}
              />
              {loading ? (
                <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground/50">
                  <Loader2 size={12} className="animate-spin" /> Reading your ledger…
                </p>
              ) : null}
            </div>
          </section>
        </main>

        <footer className="relative z-10 border-t border-hair">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 sm:flex-row sm:px-8">
            <p className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.28em] text-muted-foreground/45">
              <SunMark size={14} className="text-sun/70" />
              Mirai · 未来
            </p>
            <p className="text-[11px] text-muted-foreground/40">
              {isFiltered ? 'Filters applied' : 'All records'} · stored in your workspace database
            </p>
          </div>
        </footer>
      </div>

      <ApplicationForm open={formOpen} onClose={closeForm} initial={editing} onSubmit={handleSave} />
      <ApplicationDetail application={detail} onClose={() => setDetail(null)} onEdit={openEdit} onDelete={(app) => {
        setDetail(null)
        setDeleting(app)
      }} />
      <DeleteDialog
        application={deleting}
        pending={deletePending}
        onClose={() => (deletePending ? undefined : setDeleting(null))}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  label,
  count,
  color,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
  color?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] tracking-[0.01em] transition-all duration-200',
        active
          ? 'border-paper/25 bg-paper/[0.07] text-paper'
          : 'border-hair text-muted-foreground hover:border-hair-strong hover:text-paper',
      )}
    >
      {color ? (
        <span
          className="size-[5px] rounded-full"
          style={{ backgroundColor: color, opacity: active ? 1 : 0.55 }}
          aria-hidden="true"
        />
      ) : null}
      {label}
      <span className={cn('tabular text-[10px]', active ? 'text-paper/60' : 'text-muted-foreground/45')}>{count}</span>
    </button>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <MiraiApp />
    </ToastProvider>
  )
}
