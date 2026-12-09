import { IUseCase } from '@/application/ports/in/use-case';

type Outcome<TOut> = { readonly result: TOut } | { readonly error: Error };

/** Inner use case for the aspects: resolves with a fixed result or rejects with a fixed error. */
export class StubUseCase<TIn, TOut> implements IUseCase<TIn, TOut> {
  executed = false;

  private constructor(private readonly outcome: Outcome<TOut>) {}

  static returning<TIn, TOut>(result: TOut): StubUseCase<TIn, TOut> {
    return new StubUseCase<TIn, TOut>({ result });
  }

  static failing<TIn, TOut>(error: Error): StubUseCase<TIn, TOut> {
    return new StubUseCase<TIn, TOut>({ error });
  }

  async execute(_input: TIn): Promise<TOut> {
    this.executed = true;
    if ('error' in this.outcome) {
      throw this.outcome.error;
    }
    return this.outcome.result;
  }
}
