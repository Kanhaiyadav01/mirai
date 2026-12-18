import type { Application, ApplicationInput } from './types'

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

interface ApiErrorBody {
  error?: { code?: string; message?: string } | string
}

function readError(body: unknown, status: number): ApiError {
  const parsed = body as ApiErrorBody | null
  const raw = parsed?.error
  if (typeof raw === 'string') return new ApiError(raw, status)
  if (raw?.message) return new ApiError(raw.message, status, raw.code)
  return new ApiError(`Request failed (HTTP ${status})`, status)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    })
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0)
  }

  const text = await response.text()
  const body = text ? safeParse(text) : null

  if (!response.ok) throw readError(body, response.status)
  return body as T
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

interface ListResponse {
  ok?: boolean
  items?: Application[]
}

interface ItemResponse {
  ok?: boolean
  data?: Application
}

export async function listApplications(): Promise<Application[]> {
  const body = await request<ListResponse>('/job-applications?limit=1000', { method: 'GET' })
  return Array.isArray(body?.items) ? body.items : []
}

export async function createApplication(input: ApplicationInput): Promise<Application> {
  const body = await request<ItemResponse>('/job-applications', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  if (!body?.data) throw new ApiError('The server did not return the saved application.', 500)
  return body.data
}

export async function updateApplication(id: string, input: Partial<ApplicationInput>): Promise<Application> {
  const body = await request<ItemResponse>(`/job-applications/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
  if (!body?.data) throw new ApiError('The server did not return the updated application.', 500)
  return body.data
}

export async function deleteApplication(id: string): Promise<void> {
  await request<{ ok?: boolean }>(`/job-applications/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
