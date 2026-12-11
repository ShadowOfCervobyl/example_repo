/** The envelope of every API response (tech/api-spec.md, Conventions). */
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };
