export type LogContext = Readonly<Record<string, unknown>>;

/** Used only by the aspects (decorators over the use cases), never by business code. */
export interface ILogger {
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
}
