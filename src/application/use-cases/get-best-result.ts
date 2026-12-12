import { IUseCase } from '@/application/ports/in/use-case';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameState } from '@/domain/engine/game-state';
import { IMove } from '@/domain/engine/move';
import { IPlayable } from '@/domain/engine/playable';
import { IGameVariantFactory } from '@/domain/engine/variant-factory';
import { GameProgress } from '@/domain/progress/game-progress';

export interface GetBestResultInput<TMove extends IMove, TState, TStats> {
  /** The match being played; an IMatch from StartGameUseCase fits. */
  readonly match: IPlayable<TMove, TState, TStats>;
}

/**
 * The result on the device that a match of any variant has to beat: the best match of its game or, in a game with
 * levels, the record of the level it is played on. Which one is the game's progress model's call, so there is no
 * check on the kind of game here. `undefined` when the game, or the level, was never finished before.
 */
export class GetBestResultUseCase<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
> implements IUseCase<GetBestResultInput<TMove, TState, TStats>, TStats | undefined> {
  constructor(
    private readonly factory: IGameVariantFactory<TCell, TMove, TState, TStats, TProgress>,
    private readonly repository: IProgressRepository<TProgress>,
  ) {}

  async execute({ match }: GetBestResultInput<TMove, TState, TStats>): Promise<TStats | undefined> {
    const progress = await this.repository.load(this.factory.gameId);
    return this.factory.createProgressModel().bestFor(progress, match.stats);
  }
}
