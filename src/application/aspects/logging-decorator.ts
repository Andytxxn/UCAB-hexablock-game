import { IUseCase } from '@/application/ports/in/use-case';
import { IClock } from '@/application/ports/out/clock';
import { ILogger } from '@/application/ports/out/logger';

import { UseCaseDecorator } from './use-case-decorator';

/**
 * Logging aspect: records which use case ran, how long it took and whether it succeeded or failed.
 *
 * Input, output and error messages are never logged, only the error's class name, so passwords and
 * session tokens cannot reach the log. The name is passed in because minification can rename classes.
 */
export class LoggingDecorator<TIn, TOut> extends UseCaseDecorator<TIn, TOut> {
  constructor(
    inner: IUseCase<TIn, TOut>,
    private readonly useCaseName: string,
    private readonly logger: ILogger,
    private readonly clock: IClock,
  ) {
    super(inner);
  }

  async execute(input: TIn): Promise<TOut> {
    const start = this.clock.now();
    try {
      const result = await this.inner.execute(input);
      this.logger.info('use case succeeded', {
        useCase: this.useCaseName,
        durationMs: this.clock.now() - start,
      });
      return result;
    } catch (error) {
      this.logger.error('use case failed', {
        useCase: this.useCaseName,
        durationMs: this.clock.now() - start,
        error: error instanceof Error ? error.name : 'UnknownError',
      });
      throw error;
    }
  }
}
