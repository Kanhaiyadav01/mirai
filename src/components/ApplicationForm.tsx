import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Modal } from './overlay'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { STATUS_LIST, type Application, type ApplicationInput, type Status } from '@/lib/types'
import { normaliseUrl, todayInputValue, toDateInputValue } from '@/lib/format'
import { cn } from '@/lib/cn'

type FieldKey = 'company' | 'role' | 'appliedDate' | 'jobUrl'
type Errors = Partial<Record<FieldKey, string>>

interface FormValues {
  company: string
  role: string
  appliedDate: string
  status: Status
  salary: string
  jobUrl: string
  notes: string
}

const EMPTY: FormValues = {
  company: '',
  role: '',
  appliedDate: '',
  status: 'applied',
  salary: '',
  jobUrl: '',
  notes: '',
}

interface ApplicationFormProps {
  open: boolean
  onClose: () => void
  initial: Application | null
  onSubmit: (input: ApplicationInput) => Promise<void>
}

function validate(values: FormValues): Errors {
  const errors: Errors = {}
  if (!values.company.trim()) errors.company = 'Company is required.'
  if (!values.role.trim()) errors.role = 'Role is required.'
  if (!values.appliedDate) errors.appliedDate = 'Applied date is required.'
  else if (Number.isNaN(new Date(values.appliedDate).getTime())) errors.appliedDate = 'Enter a valid date.'
  if (values.jobUrl.trim() && normaliseUrl(values.jobUrl) === null) {
    errors.jobUrl = 'That does not look like a link — try company.com/careers/role.'
  }
  return errors
}

export function ApplicationForm({ open, onClose, initial, onSubmit }: ApplicationFormProps) {
  const [values, setValues] = useState<FormValues>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(initial)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setFormError(null)
    setSaving(false)
    setValues(
      initial
        ? {
            company: initial.company,
            role: initial.role,
            appliedDate: toDateInputValue(initial.appliedDate),
            status: initial.status,
            salary: initial.salary ?? '',
            jobUrl: initial.jobUrl ?? '',
            notes: initial.notes ?? '',
          }
        : { ...EMPTY, appliedDate: todayInputValue() },
    )
  }, [open, initial])

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    if (key in errors) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as FieldKey]
        return next
      })
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setFormError('A few fields still need your attention.')
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit({
        company: values.company.trim(),
        role: values.role.trim(),
        appliedDate: new Date(`${values.appliedDate}T09:00:00`).toISOString(),
        status: values.status,
        salary: values.salary.trim() || null,
        jobUrl: values.jobUrl.trim() ? normaliseUrl(values.jobUrl) : null,
        notes: values.notes.trim() || null,
      })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save this application.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="application-form-title">
      <form onSubmit={handleSubmit} noValidate>
        <div className="border-b border-hair px-6 pb-5 pt-7 sm:px-8">
          <p className="eyebrow">{isEdit ? 'Edit application' : 'New application'}</p>
          <h2 id="application-form-title" className="mt-2 font-serif text-[28px] leading-tight text-paper sm:text-[32px]">
            {isEdit ? initial?.company : 'Log a new application'}
          </h2>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">
            {isEdit ? 'Update the record — everything stays on this device’s database.' : '未来 is built one entry at a time.'}
          </p>
        </div>

        <div className="grid gap-x-6 gap-y-6 px-6 py-6 sm:grid-cols-2 sm:px-8">
          <Field label="Company" htmlFor="field-company" required error={errors.company}>
            <Input
              id="field-company"
              data-autofocus
              value={values.company}
              onChange={(event) => update('company', event.target.value)}
              placeholder="e.g. Naoshima Studio"
              autoComplete="organization"
              aria-invalid={Boolean(errors.company)}
              className={inputClass(Boolean(errors.company))}
            />
          </Field>

          <Field label="Role" htmlFor="field-role" required error={errors.role}>
            <Input
              id="field-role"
              value={values.role}
              onChange={(event) => update('role', event.target.value)}
              placeholder="e.g. Product Designer"
              autoComplete="off"
              aria-invalid={Boolean(errors.role)}
              className={inputClass(Boolean(errors.role))}
            />
          </Field>

          <Field label="Applied on" htmlFor="field-date" required error={errors.appliedDate}>
            <Input
              id="field-date"
              type="date"
              value={values.appliedDate}
              max={todayInputValue()}
              onChange={(event) => update('appliedDate', event.target.value)}
              aria-invalid={Boolean(errors.appliedDate)}
              className={cn(inputClass(Boolean(errors.appliedDate)), 'tabular')}
            />
          </Field>

          <Field label="Salary" htmlFor="field-salary" hint="Free text — currency as you like it.">
            <Input
              id="field-salary"
              value={values.salary}
              onChange={(event) => update('salary', event.target.value)}
              placeholder="₹12 LPA · $80k · €55,000"
              className={inputClass(false)}
            />
          </Field>

          <div className="sm:col-span-2">
            <Field label="Stage" hint="Where this application stands today.">
              <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Application stage">
                {STATUS_LIST.map((meta) => {
                  const selected = values.status === meta.value
                  return (
                    <button
                      key={meta.value}
                      type="button"
                      onClick={() => update('status', meta.value)}
                      aria-pressed={selected}
                      className={cn(
                        'group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] tracking-[0.02em] transition-all duration-200',
                        selected ? 'text-paper' : 'border-hair text-muted-foreground hover:text-paper',
                      )}
                      style={
                        selected
                          ? {
                              borderColor: `color-mix(in oklab, ${meta.color} 55%, transparent)`,
                              backgroundColor: `color-mix(in oklab, ${meta.color} 14%, transparent)`,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="size-[5px] rounded-full transition-transform group-hover:scale-125"
                        style={{ backgroundColor: meta.color, opacity: selected ? 1 : 0.6 }}
                      />
                      {meta.label}
                    </button>
                  )
                })}
              </div>
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field
              label="Job URL"
              htmlFor="field-url"
              hint="Optional — we will add https:// for you."
              error={errors.jobUrl}
            >
              <Input
                id="field-url"
                value={values.jobUrl}
                onChange={(event) => update('jobUrl', event.target.value)}
                placeholder="company.com/careers/product-designer"
                inputMode="url"
                aria-invalid={Boolean(errors.jobUrl)}
                className={inputClass(Boolean(errors.jobUrl))}
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Notes" htmlFor="field-notes" hint={`${values.notes.length}/4000`}>
              <Textarea
                id="field-notes"
                value={values.notes}
                onChange={(event) => update('notes', event.target.value.slice(0, 4000))}
                placeholder="Contacts, interview prep, the recruiter’s name…"
                rows={4}
                className={cn(
                  'min-h-[104px] resize-y rounded-none border border-hair bg-transparent px-3 py-2.5 text-[13.5px] leading-relaxed text-paper transition-colors placeholder:text-muted-foreground/40 focus-visible:border-hair-strong focus-visible:ring-0',
                )}
              />
            </Field>
          </div>
        </div>

        <div className="sticky bottom-0 border-t border-hair bg-[#101010] px-6 py-4 sm:px-8">
          {formError ? (
            <p role="alert" className="mb-3 text-[12px] text-sun">
              {formError}
            </p>
          ) : (
            <p className="mb-3 text-[11px] text-muted-foreground/60">Company, role and applied date are required.</p>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="h-10 rounded-sm px-4 text-[12.5px] text-muted-foreground hover:bg-white/5 hover:text-paper"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-10 rounded-sm bg-sun px-5 text-[12.5px] font-medium text-primary-foreground transition-all hover:bg-[#e04a2f] disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : null}
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

function inputClass(hasError: boolean) {
  return cn(
    'h-10 rounded-none border-0 border-b bg-transparent px-0 text-[14px] text-paper transition-colors placeholder:text-muted-foreground/35 focus-visible:border-sun focus-visible:ring-0',
    hasError ? 'border-sun/70' : 'border-hair-strong',
  )
}

function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="eyebrow">
          {label}
          {required ? <span className="ml-1 text-sun/80">*</span> : null}
        </label>
        {hint ? <span className="text-[10px] tabular text-muted-foreground/45">{hint}</span> : null}
      </div>
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-1.5 text-[11.5px] text-sun">{error}</p> : null}
    </div>
  )
}
