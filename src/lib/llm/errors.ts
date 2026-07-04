export type AppErrorCode =
  | "LLM_CONFIG_MISSING"
  | "LLM_TIMEOUT"
  | "LLM_AUTH_ERROR"
  | "LLM_PROVIDER_ERROR"
  | "LLM_JSON_PARSE_ERROR"
  | "REQUEST_INVALID";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: AppErrorCode, message: string, status = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError("LLM_PROVIDER_ERROR", error.message, 500);
  return new AppError("LLM_PROVIDER_ERROR", "Unknown provider error", 500, error);
}
