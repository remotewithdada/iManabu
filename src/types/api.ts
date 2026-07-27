/** Successful or failed API envelope shared by future transports. */
export type ApiResponse<T> =
  | { ok: true; data: T; requestId: string; meta?: Readonly<Record<string, unknown>> }
  | ErrorResponse;

/** Safe API error payload that never exposes infrastructure details. */
export interface ErrorResponse {
  ok: false;
  error: { code: string; message: string; fields?: Readonly<Record<string, string>> };
  requestId: string;
}

/** A bounded page of records and its optional continuation cursor. */
export interface PaginatedResult<T> {
  items: readonly T[];
  nextCursor: string | null;
  total?: number;
}

