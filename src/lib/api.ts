import type { ApiResponse } from "@/types/shared.types";

/** Thrown when the server returns { success: false } or a non-OK HTTP status. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Typed fetch wrapper for internal API routes.
 * Expects responses shaped as ApiResponse<T> (see src/types/shared.types.ts).
 * Throws ApiError on HTTP errors or { success: false } responses.
 */
function buildRequestHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return headers;
}

export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: buildRequestHeaders(options?.headers),
  });

  if (!response.ok) {
    throw new ApiError(
      `Request failed with status ${String(response.status)}`,
      undefined,
      response.status,
    );
  }

  let json: ApiResponse<T>;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError("Invalid response from server", undefined, response.status);
  }

  if (!json.success) {
    throw new ApiError(json.error, json.code, response.status);
  }

  return json.data;
}
