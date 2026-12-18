/** Date + text helpers shared by the tracker UI. */

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** `18 Dec 2026` */
export function formatDate(value: string | Date): string {
  const date = toDate(value)
  if (!date) return '—'
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`
}

/** `18 Dec` — compact list view */
export function formatDateShort(value: string | Date): string {
  const date = toDate(value)
  if (!date) return '—'
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
}

/** `2026-12-18` for `<input type="date">` */
export function toDateInputValue(value: string | Date | null | undefined): string {
  if (!value) return ''
  const date = toDate(value)
  if (!date) return ''
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayInputValue(): string {
  return toDateInputValue(new Date())
}

/** `2026年12月18日 · 金` */
export function formatJapaneseToday(date = new Date()): string {
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()]
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 · ${weekday}`
}

export function formatTodayLong(date = new Date()): string {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`
}

/** `today`, `3d ago`, `2mo ago` */
export function relativeDays(value: string | Date): string {
  const date = toDate(value)
  if (!date) return ''
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const startOfDate = new Date(date)
  startOfDate.setHours(0, 0, 0, 0)
  const days = Math.round((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000)

  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days === -1) return 'tomorrow'
  if (days < 0) return `in ${Math.abs(days)}d`
  if (days < 30) return `${days}d ago`
  const months = Math.round(days / 30)
  if (months < 12) return `${months}mo ago`
  return `${Math.round(months / 12)}y ago`
}

/** Up to two initials, used for the monogram. */
export function initials(company: string): string {
  const words = company
    .replace(/[^\p{L}\p{N}\s&.-]/gu, ' ')
    .split(/[\s.-]+/)
    .filter(Boolean)
  if (words.length === 0) return '·'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

/** Strip the protocol + `www.` for a calm, readable link label. */
export function prettyUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const path = parsed.pathname === '/' ? '' : parsed.pathname
    return `${parsed.hostname.replace(/^www\./, '')}${path}`.replace(/\/$/, '')
  } catch {
    return url
  }
}

/**
 * Accepts `company.com/jobs/1`, `https://company.com/jobs/1`.
 * Returns the normalised href, or null when it cannot be a web link.
 */
export function normaliseUrl(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null
  if (/\s/.test(value)) return null
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value) ? value : `https://${value}`
  try {
    const parsed = new URL(candidate)
    if (!parsed.hostname.includes('.')) return null
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

export function pluralise(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`)
}
