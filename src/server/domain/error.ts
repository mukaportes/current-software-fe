export type AppErrorCode = "BAD_REQUEST" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "INTERNAL_SERVER_ERROR";

/** Thrown by services. The tRPC layer turns it into a TRPCError with the same code. */
export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(message: string, options: { code: AppErrorCode; cause?: unknown }) {
    super(message, { cause: options.cause });
    this.name = "AppError";
    this.code = options.code;
  }
}
