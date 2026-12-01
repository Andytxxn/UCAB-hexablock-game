import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameStatus } from '../shared/game-status';
import { GameEventBus } from './game-event-bus';

describe('BaseVariantFactory', () => {
  it('should_start_the_match_from_the_initial_state_of_the_seed', () => {
    // Arrange
    const factory = new FakeVariantFactory();

    // Act
    const { match } = factory.createMatch(42, new GameEventBus());

    // Assert
    expect(match.state.total).toBe(42);
    expect(match.status).toBe(GameStatus.Playing);
  });

  it('should_play_with_the_rules_and_scoring_of_its_variant', () => {
    // Arrange
    const { match } = new FakeVariantFactory().createMatch(0, new GameEventBus());

    // Act
    match.submitMove(FakeMove.adding(6));

    // Assert
    expect(match.score.value).toBe(6);
  });

  it('should_undo_moves_played_through_the_match_when_the_variant_allows_it', () => {
    // Arrange
    const { match, undo } = new FakeVariantFactory(1).createMatch(0, new GameEventBus());
    match.submitMove(FakeMove.adding(5));

    // Act
    undo?.undo();

    // Assert
    expect(match.score.value).toBe(0);
  });

  it('should_return_no_undo_when_the_variant_has_none', () => {
    // Arrange
    const factory = new FakeVariantFactory(0);

    // Act
    const { undo } = factory.createMatch(0, new GameEventBus());

    // Assert
    expect(undo).toBeNull();
  });

  it('should_publish_the_match_events_on_the_given_bus', () => {
    // Arrange
    const bus = new GameEventBus();
    const listener = new RecordingListener();
    bus.subscribe(listener);
    const { match } = new FakeVariantFactory().createMatch(0, bus);

    // Act
    match.submitMove(FakeMove.adding(1));

    // Assert
    expect(listener.heard).toHaveLength(1);
  });
});
