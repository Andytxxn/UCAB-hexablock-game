import { GameProgress } from '@/domain/progress/game-progress';
import { IUseCase } from '@/application/ports/in/use-case';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameState } from '@/domain/engine/game-state';
import { IMove } from '@/domain/engine/move';
import { IGameVariantFactory } from '@/domain/engine/variant-factory';

/**
 * Puts one game's progress on the device back to the empty progress of its progress model: the progress of a
 * player who never played it. One generic class, built once per game like SaveProgressUseCase; the factory and
 * the repository share `TProgress`, so the compiler checks each pair where it is built.
 */
export class ResetProgressUseCase<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
> implements IUseCase<void, void> {
  constructor(
    private readonly factory: IGameVariantFactory<TCell, TMove, TState, TStats, TProgress>,
    private readonly repository: IProgressRepository<TProgress>,
  ) {}

  async execute(): Promise<void> {
    const model = this.factory.createProgressModel();
    await this.repository.save(model.empty(this.factory.gameId));
  }
}
