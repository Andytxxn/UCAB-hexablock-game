import { GameProgress } from '@/domain/progress/game-progress';
import { IUseCase } from '@/application/ports/in/use-case';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameState } from '@/domain/engine/game-state';
import { IMove } from '@/domain/engine/move';
import { IPlayable } from '@/domain/engine/playable';
import { IGameVariantFactory } from '@/domain/engine/variant-factory';

export interface SaveProgressInput<TMove extends IMove, TState, TStats> {
  /** The match that has just ended; an IMatch from StartGameUseCase fits. */
  readonly match: IPlayable<TMove, TState, TStats>;
}

/**
 * Stores on the device what a finished match adds to the player's progress in its game, with that game's
 * progress model. It closes the match's stats once and returns them, so the victory or defeat screen shows
 * exactly what was saved (a second `finalStats()` would measure a later time). It does not talk to the
 * backend: SyncProgressUseCase does that afterwards.
 */
export class SaveProgressUseCase<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
> implements IUseCase<SaveProgressInput<TMove, TState, TStats>, TStats> {
  constructor(
    private readonly factory: IGameVariantFactory<TCell, TMove, TState, TStats, TProgress>,
    private readonly repository: IProgressRepository<TProgress>,
  ) {}

  async execute({ match }: SaveProgressInput<TMove, TState, TStats>): Promise<TStats> {
    const stats = match.finalStats();
    const progress = await this.repository.load(this.factory.gameId);
    const model = this.factory.createProgressModel();
    await this.repository.save(model.record(progress, stats));
    return stats;
  }
}
