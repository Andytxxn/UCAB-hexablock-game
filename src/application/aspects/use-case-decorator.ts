import { IUseCase } from '@/application/ports/in/use-case';

/**
 * Base of the aspects (Decorator pattern): a use case that wraps another one. Because it works over the
 * generic `IUseCase`, any aspect applies to every use case, and so to the four variants, unchanged.
 */
export abstract class UseCaseDecorator<TIn, TOut> implements IUseCase<TIn, TOut> {
  protected constructor(protected readonly inner: IUseCase<TIn, TOut>) {}

  abstract execute(input: TIn): Promise<TOut>;
}
