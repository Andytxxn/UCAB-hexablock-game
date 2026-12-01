import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameEventBus } from './game-event-bus';

describe('BaseVariantFactory', () => {
  it('should_start_the_match_from_the_seed_given_to_the_factory', () => {
    // Arrange
    const factory = new FakeVariantFactory(0, 42);

    // Act
    const match = factory.createMatch(new GameEventBus());

    // Assert
    expect(match.state.total).toBe(42);
  });

  it('should_play_with_the_rules_and_scoring_of_its_variant', () => {
    // Arrange
    const match = new FakeVariantFactory().createMatch(new GameEventBus());

    // Act
    match.submitMove(FakeMove.adding(6));

    // Assert
    expect(match.stats.points).toBe(6);
  });

  it('should_undo_moves_played_through_the_match_when_the_variant_allows_it', () => {
    // Arrange
    const match = new FakeVariantFactory(1).createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(5));

    // Act
    match.undo();

    // Assert
    expect(match.stats.points).toBe(0);
  });

  it('should_have_nothing_to_undo_after_a_move_when_the_variant_has_no_undo', () => {
    // Arrange
    const match = new FakeVariantFactory(0).createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(5));

    // Act
    match.undo();

    // Assert
    expect(match.stats.points).toBe(5);
    expect(match.canUndo()).toBe(false);
    expect(match.canRedo()).toBe(false);
  });

  it('should_publish_the_match_events_on_the_given_bus', () => {
    // Arrange
    const bus = new GameEventBus();
    const listener = new RecordingListener();
    bus.subscribe(listener);
    const match = new FakeVariantFactory().createMatch(bus);

    // Act
    match.submitMove(FakeMove.adding(1));

    // Assert
    expect(listener.heard).toHaveLength(1);
  });
});
