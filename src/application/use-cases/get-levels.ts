import { IUseCase } from '@/application/ports/in/use-case';
import { ILevelRepository } from '@/application/ports/out/level-repository';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelProgress } from '@/domain/levels/level-progress';
import { LevelState } from '@/domain/levels/level-state';
import { levelState } from '@/domain/levels/level-rules';
import { GameId } from '@/domain/shared/game-id';

export interface GetLevelsInput {
  readonly gameId: GameId;
}

export interface LevelWithState {
  readonly level: LevelDefinition;
  readonly state: LevelState;
}

/** Levels of any level-based game with their state, read from the local progress with the domain's unlock rule. */
export class GetLevelsUseCase<TStats> implements IUseCase<
  GetLevelsInput,
  readonly LevelWithState[]
> {
  constructor(
    private readonly levels: ILevelRepository,
    private readonly progress: IProgressRepository<LevelProgress<TStats>>,
  ) {}

  async execute({ gameId }: GetLevelsInput): Promise<readonly LevelWithState[]> {
    const [levels, { progress }] = await Promise.all([
      this.levels.findAll(gameId),
      this.progress.load(gameId),
    ]);
    return levels.map((level) => ({ level, state: levelState(progress, level.number) }));
  }
}
