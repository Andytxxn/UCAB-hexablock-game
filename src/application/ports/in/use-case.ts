/**
 * Input port shared by every use case. A single `execute` lets the aspects (decorators in
 * `application/aspects`) wrap any use case without knowing which one it is.
 */
export interface IUseCase<TIn, TOut> {
  execute(input: TIn): Promise<TOut>;
}
