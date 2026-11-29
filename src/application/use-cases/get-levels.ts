import { IUseCase } from '@/application/ports/in/use-case';
import { ILevelRepository } from '@/application/ports/out/level-repository';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';
import { LevelNumber } from '@/domain/levels/level-number';
import { LevelState } from '@/domain/progress/level-state';
import { PlayerProgress } from '@/domain/progress/player-progress';

export interface GetLevelsInput {
  readonly gameId: GameId;
}

export interface LevelWithState {
  readonly level: LevelDefinition;
  readonly unlocked: boolean;
}

/** Levels of any game with their lock state, read from the local progress. */
export class GetLevelsUseCase implements IUseCase<GetLevelsInput, readonly LevelWithState[]> {
  constructor(
    private readonly levels: ILevelRepository,
    private readonly progress: IProgressRepository,
  ) {}

  async execute({ gameId }: GetLevelsInput): Promise<readonly LevelWithState[]> {
    const [levels, progress] = await Promise.all([
      this.levels.findAll(gameId),
      this.progress.load(gameId),
    ]);
    return levels.map((level) => ({ level, unlocked: isUnlocked(level, progress) }));
  }
}

/** Level 1 is always open; level n opens once level n - 1 is completed. */
function isUnlocked(level: LevelDefinition, progress: PlayerProgress): boolean {
  const n = level.number.value;
  return n === 1 || progress.recordFor(LevelNumber.of(n - 1))?.state === LevelState.completed;
}
