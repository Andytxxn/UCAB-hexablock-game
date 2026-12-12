import { IUseCase } from '@/application/ports/in/use-case';
import { GetLevelsInput, LevelWithState } from '@/application/use-cases/get-levels';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';

import { MatchSummary } from './match-summary';

/** One level as the level selection shows it. */
export interface LevelView {
  readonly level: LevelDefinition;
  readonly state: LevelState;
  /** The best result on a completed level: its score and, in a game that awards them, its stars. */
  readonly best?: MatchSummary;
}

/**
 * The levels of one game as the level selection shows them: the game's GetLevels, with the best result of each
 * completed level turned into the same summary the end-of-match panel shows, by the variant's own presenter. Its
 * type parameters stay inside, like GameViewModel's, so the screen has no variant check and no cast.
 */
export class LevelList<
  TStats extends LevelRecord,
  TLevel extends LevelDefinition,
> implements IUseCase<GetLevelsInput, readonly LevelView[]> {
  constructor(
    private readonly getLevels: IUseCase<GetLevelsInput, readonly LevelWithState<TLevel, TStats>[]>,
    private readonly presenter: { summarize(stats: TStats): MatchSummary },
  ) {}

  async execute(input: GetLevelsInput): Promise<readonly LevelView[]> {
    const levels = await this.getLevels.execute(input);
    return levels.map(({ level, state, record }) => ({
      level,
      state,
      best: record && state === LevelState.Completed ? this.presenter.summarize(record) : undefined,
    }));
  }
}
