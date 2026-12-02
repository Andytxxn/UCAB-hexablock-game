import { GameEventBus } from '@/domain/engine/game-event-bus';

import { FakeMove, FakeVariantFactory, PointsAdded } from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';
import { StartGameUseCase } from './start-game';

describe('StartGameUseCase', () => {
  it('should_start_a_match_at_the_variant_initial_state_when_no_level_is_given', async () => {
    // Arrange
    const useCase = new StartGameUseCase(new FakeVariantFactory(0, 7), new GameEventBus());

    // Act
    const match = await useCase.execute({});

    // Assert
    expect([match.state.total, match.state.turn, match.stats.points]).toEqual([7, 0, 0]);
  });

  it('should_publish_the_match_events_on_the_injected_bus_when_a_move_is_played', async () => {
    // Arrange
    const bus = new GameEventBus();
    const listener = new RecordingListener();
    bus.subscribe(listener);
    const match = await new StartGameUseCase(new FakeVariantFactory(), bus).execute({});

    // Act
    match.submitMove(FakeMove.adding(3));

    // Assert
    expect(listener.heard).toEqual([new PointsAdded(3)]);
  });
});
