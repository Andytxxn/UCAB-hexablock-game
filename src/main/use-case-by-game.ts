import { IUseCase } from '@/application/ports/in/use-case';
import { GameId } from '@/domain/shared/game-id';

/** A use case was asked for a game that has none registered. */
export class UnknownGameError extends Error {
  constructor(gameId: GameId) {
    super(`No use case is registered for the game '${gameId}'`);
    this.name = 'UnknownGameError';
  }
}

/**
 * One use case for every game, made of one generic instance per game (each typed by that game's progress), chosen
 * by the input's game id. It is a lookup in a registry, like `VariantRegistry`, not a branch on the variant: a new
 * game is one more entry. Being an `IUseCase`, the aspects wrap it once for every game.
 */
export class UseCaseByGame<TIn extends { readonly gameId: GameId }, TOut> implements IUseCase<
  TIn,
  TOut
> {
  constructor(private readonly games: ReadonlyMap<GameId, IUseCase<TIn, TOut>>) {}

  async execute(input: TIn): Promise<TOut> {
    const useCase = this.games.get(input.gameId);
    if (!useCase) {
      throw new UnknownGameError(input.gameId);
    }
    return useCase.execute(input);
  }
}
