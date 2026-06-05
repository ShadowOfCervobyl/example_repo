import type { ApiResponse } from '@/types'

/** Thrown when the server returns { success: false } or a non-OK HTTP status. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Typed fetch wrapper for internal API routes.
 * Expects responses shaped as ApiResponse<T> (see src/types/index.ts).
 * Throws ApiError on HTTP errors or { success: false } responses.
 */
export async function apiFetch<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  const json = (await response.json()) as ApiResponse<T>

  if (!json.success) {
    throw new ApiError(json.error, json.code, response.status)
  }

  return json.data
}
