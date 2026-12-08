import { ILogger, LogContext } from '@/application/ports/out/logger';

/** The console's channels the logger writes to; `console` itself fits. */
export type LogSink = Pick<Console, 'info' | 'warn' | 'error'>;

const PREFIX = '[hexablock]';

/** Writes the aspects' log lines to the console (Metro's terminal in development, the device log otherwise). */
export class ConsoleLogger implements ILogger {
  constructor(private readonly sink: LogSink = console) {}

  info(message: string, context?: LogContext): void {
    this.sink.info(...line(message, context));
  }

  warn(message: string, context?: LogContext): void {
    this.sink.warn(...line(message, context));
  }

  error(message: string, context?: LogContext): void {
    this.sink.error(...line(message, context));
  }
}

const line = (message: string, context?: LogContext): unknown[] =>
  context === undefined ? [`${PREFIX} ${message}`] : [`${PREFIX} ${message}`, context];
