import { LevelDefinition } from '@/domain/levels/level-definition';
import { toGameId } from '@/domain/progress/game-id';
import { LevelRecord } from '@/domain/progress/level-record';
import { PlayerProgress } from '@/domain/progress/player-progress';

import { InMemoryLevelRepository } from '../../../tests/fakes/in-memory-level-repository';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { GetLevelsUseCase } from './get-levels';

const FIT = toGameId('hexa-fit');

const levelDef = (number: number): LevelDefinition => ({
  id: `fit-${number}`,
  gameId: FIT,
  number,
  difficulty: 'easy',
});

const levels = new InMemoryLevelRepository([levelDef(1), levelDef(2), levelDef(3)]);

const progressWith = (...records: LevelRecord[]) =>
  new InMemoryProgressRepository(PlayerProgress.create({ gameId: FIT, highScore: 0, records }));

const unlockedOf = (result: readonly { level: LevelDefinition; unlocked: boolean }[]) =>
  result.map(({ level, unlocked }) => ({ number: level.number, unlocked }));

describe('GetLevelsUseCase', () => {
  it('should_unlock_only_first_level_when_player_has_no_progress', async () => {
    // Arrange
    const useCase = new GetLevelsUseCase(levels, new InMemoryProgressRepository());

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(unlockedOf(result)).toEqual([
      { number: 1, unlocked: true },
      { number: 2, unlocked: false },
      { number: 3, unlocked: false },
    ]);
  });

  it('should_unlock_next_level_when_previous_level_is_completed', async () => {
    // Arrange
    const progress = progressWith(
      LevelRecord.create({ number: 1, stars: 2, bestScore: 300, completed: true }),
    );
    const useCase = new GetLevelsUseCase(levels, progress);

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(unlockedOf(result)).toEqual([
      { number: 1, unlocked: true },
      { number: 2, unlocked: true },
      { number: 3, unlocked: false },
    ]);
  });

  it('should_keep_next_level_locked_when_previous_level_is_played_but_not_completed', async () => {
    // Arrange
    const progress = progressWith(
      LevelRecord.create({ number: 1, stars: 0, bestScore: 50, completed: false }),
    );
    const useCase = new GetLevelsUseCase(levels, progress);

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(unlockedOf(result)[1]).toEqual({ number: 2, unlocked: false });
  });
});
