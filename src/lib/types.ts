export const STATUSES = ['applied', 'assessment', 'interview', 'offer', 'rejected'] as const

export type Status = (typeof STATUSES)[number]

export interface Application {
  id: string
  company: string
  role: string
  appliedDate: string
  status: Status
  jobUrl: string | null
  salary: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface ApplicationInput {
  company: string
  role: string
  appliedDate: string
  status: Status
  jobUrl?: string | null
  salary?: string | null
  notes?: string | null
}

interface StatusMeta {
  value: Status
  label: string
  jp: string
  color: string
  blurb: string
}

export const STATUS_META: Record<Status, StatusMeta> = {
  applied: {
    value: 'applied',
    label: 'Applied',
    jp: '応募',
    color: '#a79e92',
    blurb: 'Sent and waiting',
  },
  assessment: {
    value: 'assessment',
    label: 'Assessment',
    jp: '課題',
    color: '#c8a96a',
    blurb: 'Take-home or test',
  },
  interview: {
    value: 'interview',
    label: 'Interview',
    jp: '面接',
    color: '#6e8fae',
    blurb: 'In conversation',
  },
  offer: {
    value: 'offer',
    label: 'Offer',
    jp: '内定',
    color: '#5e8e71',
    blurb: 'On the table',
  },
  rejected: {
    value: 'rejected',
    label: 'Rejected',
    jp: '不採用',
    color: '#a05b4b',
    blurb: 'Closed',
  },
}

export const STATUS_LIST: StatusMeta[] = STATUSES.map((status) => STATUS_META[status])

export const ACTIVE_STATUSES: Status[] = ['applied', 'assessment', 'interview']

export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value)
}

export function statusMeta(value: string): StatusMeta {
  return isStatus(value) ? STATUS_META[value] : STATUS_META.applied
}

/** Progress order used for sorting — further along the pipeline sorts first. */
const STATUS_RANK: Record<Status, number> = {
  offer: 0,
  interview: 1,
  assessment: 2,
  applied: 3,
  rejected: 4,
}

export function statusRank(value: string): number {
  return isStatus(value) ? STATUS_RANK[value] : 9
}

export type SortKey = 'recent' | 'oldest' | 'company' | 'status'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'recent', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A–Z' },
  { value: 'status', label: 'Pipeline stage' },
]
