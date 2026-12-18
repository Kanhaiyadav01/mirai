import { ArrowUpRight, CalendarDays, Pencil, Trash2, Wallet } from 'lucide-react'
import { Drawer } from './overlay'
import { StatusPill } from './StatusPill'
import { Button } from '@/components/ui/button'
import type { Application } from '@/lib/types'
import { formatDate, initials, prettyUrl, relativeDays } from '@/lib/format'

interface ApplicationDetailProps {
  application: Application | null
  onClose: () => void
  onEdit: (application: Application) => void
  onDelete: (application: Application) => void
}

export function ApplicationDetail({ application, onClose, onEdit, onDelete }: ApplicationDetailProps) {
  return (
    <Drawer open={Boolean(application)} onClose={onClose} labelledBy="application-detail-title">
      {application ? (
        <div className="flex min-h-full flex-col">
          <div className="flex-1 px-6 pb-8 pt-8 sm:px-8">
            <p className="eyebrow">Application</p>

            <div className="mt-4 flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center border border-hair-strong font-serif text-[17px] text-paper/80">
                {initials(application.company)}
              </span>
              <div className="min-w-0">
                <h2
                  id="application-detail-title"
                  className="font-serif text-[27px] leading-[1.15] tracking-tight text-paper sm:text-[30px]"
                >
                  {application.company}
                </h2>
                <p className="mt-1 text-[13px] text-muted-foreground">{application.role}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <StatusPill status={application.status} />
              <span className="text-[11px] text-muted-foreground/60">
                added {relativeDays(application.createdAt)}
              </span>
            </div>

            <dl className="mt-8 space-y-5 border-t border-hair pt-6">
              <Row icon={CalendarDays} label="Applied on">
                <span className="tabular text-paper/90">{formatDate(application.appliedDate)}</span>
                <span className="ml-2 text-[11px] text-muted-foreground/50">{relativeDays(application.appliedDate)}</span>
              </Row>

              <Row icon={Wallet} label="Salary">
                {application.salary ? (
                  <span className="text-paper/90">{application.salary}</span>
                ) : (
                  <span className="text-muted-foreground/45">Not specified</span>
                )}
              </Row>

              <Row icon={ArrowUpRight} label="Job posting">
                {application.jobUrl ? (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1.5 break-all text-[13px] text-paper/90 underline decoration-hair-strong decoration-1 underline-offset-4 transition-colors hover:text-sun hover:decoration-sun/60"
                  >
                    {prettyUrl(application.jobUrl)}
                  </a>
                ) : (
                  <span className="text-muted-foreground/45">No link saved</span>
                )}
              </Row>
            </dl>

            <div className="mt-8 border-t border-hair pt-6">
              <p className="eyebrow">Notes</p>
              {application.notes ? (
                <p className="mt-3 whitespace-pre-wrap text-[13.5px] leading-[1.75] text-paper/85">{application.notes}</p>
              ) : (
                <p className="mt-3 text-[13px] italic text-muted-foreground/45">
                  Nothing written yet — edit to add context for later.
                </p>
              )}
            </div>

            <p className="mt-10 font-jp text-[11px] tracking-[0.3em] text-muted-foreground/25">未来</p>
          </div>

          <div className="sticky bottom-0 border-t border-hair bg-[#0f0f0d]/95 px-6 py-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                onClick={() => onEdit(application)}
                className="h-10 flex-1 rounded-sm bg-paper text-[12.5px] font-medium text-[#101010] transition-colors hover:bg-white"
              >
                <Pencil size={13} strokeWidth={1.75} />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onDelete(application)}
                className="h-10 rounded-sm px-4 text-[12.5px] text-muted-foreground hover:bg-sun/10 hover:text-sun"
              >
                <Trash2 size={13} strokeWidth={1.75} />
                Delete
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Drawer>
  )
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof CalendarDays
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={14} strokeWidth={1.5} className="mt-0.5 shrink-0 text-muted-foreground/50" />
      <div className="min-w-0">
        <dt className="eyebrow">{label}</dt>
        <dd className="mt-1 text-[13.5px] leading-snug">{children}</dd>
      </div>
    </div>
  )
}
