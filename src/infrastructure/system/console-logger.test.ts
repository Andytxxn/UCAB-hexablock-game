import { ConsoleLogger, LogSink } from './console-logger';

/** A console that keeps what was written to each channel. */
class RecordingSink implements LogSink {
  readonly written: { channel: string; args: unknown[] }[] = [];
  info = (...args: unknown[]) => this.written.push({ channel: 'info', args });
  warn = (...args: unknown[]) => this.written.push({ channel: 'warn', args });
  error = (...args: unknown[]) => this.written.push({ channel: 'error', args });
}

describe('ConsoleLogger', () => {
  it('should_write_the_message_and_context_to_the_error_channel_when_an_error_is_logged', () => {
    // Arrange
    const sink = new RecordingSink();
    const context = { useCase: 'SyncProgress', durationMs: 5 };

    // Act
    new ConsoleLogger(sink).error('use case failed', context);

    // Assert
    expect(sink.written).toEqual([
      { channel: 'error', args: ['[hexablock] use case failed', context] },
    ]);
  });

  it('should_write_only_the_message_when_there_is_no_context', () => {
    // Arrange
    const sink = new RecordingSink();

    // Act
    new ConsoleLogger(sink).info('use case succeeded');

    // Assert
    expect(sink.written).toEqual([{ channel: 'info', args: ['[hexablock] use case succeeded'] }]);
  });

  it('should_write_to_the_warn_channel_when_a_warning_is_logged', () => {
    // Arrange
    const sink = new RecordingSink();

    // Act
    new ConsoleLogger(sink).warn('retrying', { attempt: 2 });

    // Assert
    expect(sink.written).toEqual([
      { channel: 'warn', args: ['[hexablock] retrying', { attempt: 2 }] },
    ]);
  });
});
