import { IUseCase } from '@/application/ports/in/use-case';
import { SaveProgressInput } from '@/application/use-cases/save-progress';
import { IMove } from '@/domain/engine/move';

/**
 * Stands in for SaveProgressUseCase at the view model's port: closes the match's stats like the real one and
 * keeps every result it returned, so a test sees how many times a finished match was saved and with what. Given
 * the real use case, it saves through it and keeps what that one returned.
 */
export class RecordingSaveProgress<TMove extends IMove, TState, TStats> implements IUseCase<
  SaveProgressInput<TMove, TState, TStats>,
  TStats
> {
  readonly saved: TStats[] = [];

  constructor(private readonly real?: IUseCase<SaveProgressInput<TMove, TState, TStats>, TStats>) {}

  async execute(input: SaveProgressInput<TMove, TState, TStats>): Promise<TStats> {
    const stats = this.real ? await this.real.execute(input) : input.match.finalStats();
    this.saved.push(stats);
    return stats;
  }
}
