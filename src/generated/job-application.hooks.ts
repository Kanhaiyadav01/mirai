// SPDX-License-Identifier: MIT
// Copyright (C) 2026 Shogo Technologies, Inc.
/**
 * JobApplication Hooks
 *
 * Customize business logic for CRUD operations.
 * This file is safe to edit - it will not be overwritten.
 */

/**
 * Result from a hook that can modify or reject the operation
 */
export interface HookResult<T = any> {
  ok: boolean
  error?: { code: string; message: string; status?: number }
  data?: T
}

/**
 * Hook context with Prisma client
 */
export interface HookContext {
  body: any
  params: Record<string, string>
  query: Record<string, string>
  userId?: string
  tunnelAuthenticated: boolean
  /** Full auth principal from the auth middleware (via, workspaceId, projectId, ...). */
  auth?: any
  prisma: any
}

/**
 * Hooks for JobApplication routes
 */
export interface JobApplicationHooks {
  /**
   * Called before listing records. Can modify where/include/orderBy.
   * Note: Query parameters (except limit, offset, userId, include, orderBy) are automatically
   * added to the where clause. This hook receives them and can override/extend it.
   */
  beforeList?: (ctx: HookContext) => Promise<HookResult<{ where?: any; include?: any; orderBy?: any }> | void>
  /** Called with listed records before they are returned. Return a replacement array to reshape them. */
  afterList?: (items: any[], ctx: HookContext) => Promise<any[] | void>
  /** Called before getting a single record. Can reject access. */
  beforeGet?: (id: string, ctx: HookContext) => Promise<HookResult | void>
  /** Called with a fetched record before it is returned. Return a replacement to reshape it. */
  afterGet?: (item: any, ctx: HookContext) => Promise<any | void>
  /** Called before creating a record. Can modify input or reject. */
  beforeCreate?: (input: any, ctx: HookContext) => Promise<HookResult<any> | void>
  /** Called after creating a record. Can perform side effects. */
  afterCreate?: (record: any, ctx: HookContext) => Promise<void>
  /** Called before updating a record. Can modify input or reject. */
  beforeUpdate?: (id: string, input: any, ctx: HookContext) => Promise<HookResult<any> | void>
  /** Called after updating a record. Can perform side effects. */
  afterUpdate?: (record: any, ctx: HookContext) => Promise<void>
  /** Called before deleting a record. Can reject deletion. */
  beforeDelete?: (id: string, ctx: HookContext) => Promise<HookResult | void>
  /** Replaces the default delete when set (e.g. to remove dependent rows in one transaction). */
  performDelete?: (id: string, ctx: HookContext) => Promise<void>
  /** Called after deleting a record. Can perform cleanup. */
  afterDelete?: (record: any, ctx: HookContext) => Promise<void>
}

const STATUSES = ['applied', 'assessment', 'interview', 'offer', 'rejected'] as const

function reject(code: string, message: string, status = 400): HookResult {
  return { ok: false, error: { code, message, status } }
}

function normaliseUrl(raw: string): { url?: string; error?: string } {
  const value = raw.trim()
  if (!value) return {}
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value) ? value : `https://${value}`
  let parsed: URL
  try {
    parsed = new URL(candidate)
  } catch {
    return { error: 'Job URL must be a valid link, e.g. https://company.com/careers/123' }
  }
  if (!parsed.hostname.includes('.') || /\s/.test(candidate)) {
    return { error: 'Job URL must be a valid link, e.g. https://company.com/careers/123' }
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { error: 'Job URL must start with http:// or https://' }
  }
  return { url: parsed.toString() }
}

/**
 * Validates and normalises a JobApplication payload.
 * `partial` is used by update so untouched fields are not required.
 */
function validate(input: any, partial: boolean): HookResult<any> {
  if (!input || typeof input !== 'object') {
    return reject('invalid_body', 'Expected a JSON object.')
  }

  const data: Record<string, unknown> = {}
  const has = (key: string) => Object.prototype.hasOwnProperty.call(input, key)

  if (!partial || has('company')) {
    const company = typeof input.company === 'string' ? input.company.trim() : ''
    if (!company) return reject('company_required', 'Company is required.')
    if (company.length > 120) return reject('company_too_long', 'Company must be 120 characters or fewer.')
    data.company = company
  }

  if (!partial || has('role')) {
    const role = typeof input.role === 'string' ? input.role.trim() : ''
    if (!role) return reject('role_required', 'Role is required.')
    if (role.length > 160) return reject('role_too_long', 'Role must be 160 characters or fewer.')
    data.role = role
  }

  if (!partial || has('appliedDate')) {
    if (input.appliedDate === undefined || input.appliedDate === null || input.appliedDate === '') {
      return reject('applied_date_required', 'Applied date is required.')
    }
    const parsed = new Date(input.appliedDate)
    if (Number.isNaN(parsed.getTime())) {
      return reject('applied_date_invalid', 'Applied date must be a valid date.')
    }
    data.appliedDate = parsed
  }

  if (!partial || has('status')) {
    if (input.status === undefined || input.status === null || input.status === '') {
      data.status = 'applied'
    } else if (typeof input.status === 'string' && (STATUSES as readonly string[]).includes(input.status)) {
      data.status = input.status
    } else {
      return reject('status_invalid', `Status must be one of: ${STATUSES.join(', ')}.`)
    }
  }

  if (has('jobUrl')) {
    const raw = typeof input.jobUrl === 'string' ? input.jobUrl : ''
    const { url, error } = normaliseUrl(raw)
    if (error) return reject('job_url_invalid', error)
    data.jobUrl = url ?? null
  }

  if (has('salary')) {
    const salary = typeof input.salary === 'string' ? input.salary.trim() : ''
    if (salary.length > 80) return reject('salary_too_long', 'Salary must be 80 characters or fewer.')
    data.salary = salary || null
  }

  if (has('notes')) {
    const notes = typeof input.notes === 'string' ? input.notes.trim() : ''
    if (notes.length > 4000) return reject('notes_too_long', 'Notes must be 4000 characters or fewer.')
    data.notes = notes || null
  }

  return { ok: true, data }
}

/**
 * Default JobApplication hooks (customize as needed)
 */
export const jobApplicationHooks: JobApplicationHooks = {
  beforeCreate: async (input) => validate(input, false),
  beforeUpdate: async (_id, input) => validate(input, true),
}
