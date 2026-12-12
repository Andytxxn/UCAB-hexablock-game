import { IUseCase } from '@/application/ports/in/use-case';
import { ILevelRepository } from '@/application/ports/out/level-repository';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { ILevelUnlockPolicy } from '@/domain/progress/level-unlock-policy';
import { GameId } from '@/domain/shared/game-id';

export interface GetLevelsInput {
  readonly gameId: GameId;
}

export interface LevelWithState<
  TLevel extends LevelDefinition = LevelDefinition,
  TStats extends LevelRecord = LevelRecord,
> {
  readonly level: TLevel;
  readonly state: LevelState;
  /** The best result on the level, as the progress keeps it; absent for a level never played. */
  readonly record?: TStats;
}

/**
 * Levels of any level-based game with their state and the best result on each, read from the local progress with
 * the game's unlock policy.
 */
export class GetLevelsUseCase<
  TStats extends LevelRecord,
  TLevel extends LevelDefinition = LevelDefinition,
> implements IUseCase<GetLevelsInput, readonly LevelWithState<TLevel, TStats>[]> {
  constructor(
    private readonly levels: ILevelRepository<TLevel>,
    private readonly progress: IProgressRepository<LevelProgress<TStats>>,
    private readonly unlock: ILevelUnlockPolicy,
  ) {}

  async execute({ gameId }: GetLevelsInput): Promise<readonly LevelWithState<TLevel, TStats>[]> {
    const [levels, progress] = await Promise.all([
      this.levels.findAll(gameId),
      this.progress.load(gameId),
    ]);
    return levels.map((level) => ({
      level,
      state: this.unlock.stateOf(progress, level.number),
      record: progress.levels.find((record) => record.number === level.number),
    }));
  }
}
