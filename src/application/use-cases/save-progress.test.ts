import { GameEventBus } from '@/domain/engine/game-event-bus';
import { EndlessProgress } from '@/domain/progress/endless-progress';

import { FakeClock } from '../../../tests/fakes/fake-clock';
import { FakeMove, FakeStats, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { SaveProgressUseCase } from './save-progress';

const GAME = 'fake-game';

const noProgress = () =>
  new InMemoryProgressRepository<EndlessProgress<FakeStats>>((gameId) => ({ gameId }));

describe('SaveProgressUseCase', () => {
  it('should_store_the_progress_recorded_from_the_final_stats_when_the_match_is_saved', async () => {
    // Arrange
    const factory = new FakeVariantFactory();
    const match = factory.createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(6));
    const repository = noProgress();

    // Act
    await new SaveProgressUseCase(factory, repository).execute({ match });

    // Assert
    expect((await repository.load(GAME)).best?.points).toBe(6);
  });

  it('should_return_the_same_stats_it_saved_when_the_clock_keeps_running', async () => {
    // Arrange
    const factory = new FakeVariantFactory(0, 0, new FakeClock(0, 1000, 5000));
    const match = factory.createMatch(new GameEventBus());
    const repository = noProgress();

    // Act
    const stats = await new SaveProgressUseCase(factory, repository).execute({ match });

    // Assert
    expect(stats.elapsedMs).toBe(1000);
    expect((await repository.load(GAME)).best).toEqual(stats);
  });

  it('should_record_against_the_stored_progress_when_the_game_was_played_before', async () => {
    // Arrange
    const factory = new FakeVariantFactory();
    const record: FakeStats = { points: 50, moves: 4, startedAt: 0, elapsedMs: 900 };
    const repository = new InMemoryProgressRepository<EndlessProgress<FakeStats>>(
      (gameId) => ({ gameId }),
      { gameId: GAME, best: record },
    );
    const match = factory.createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(3));

    // Act
    await new SaveProgressUseCase(factory, repository).execute({ match });

    // Assert
    expect((await repository.load(GAME)).best).toEqual(record);
  });
});
