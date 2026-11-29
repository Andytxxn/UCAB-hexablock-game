import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameStatus } from '../shared/game-status';
import { Seed } from '../shared/seed';
import { UndoLimit } from '../shared/undo-limit';
import { GameEventBus } from './game-event-bus';

describe('BaseVariantFactory', () => {
  it('should_start_the_engine_from_the_initial_state_of_the_seed', () => {
    // Arrange
    const factory = new FakeVariantFactory();

    // Act
    const engine = factory.createEngine(Seed.of(42), new GameEventBus());

    // Assert
    expect(engine.state.total).toBe(42);
    expect(engine.status).toBe(GameStatus.playing);
  });

  it('should_play_with_the_rules_and_scoring_of_its_variant', () => {
    // Arrange
    const engine = new FakeVariantFactory().createEngine(Seed.of(0), new GameEventBus());

    // Act
    engine.submitMove(FakeMove.adding(6));

    // Assert
    expect(engine.score.value).toBe(6);
  });

  it('should_let_the_engine_undo_when_the_variant_allows_it', () => {
    // Arrange
    const engine = new FakeVariantFactory(UndoLimit.of(1)).createEngine(
      Seed.of(0),
      new GameEventBus(),
    );
    engine.submitMove(FakeMove.adding(3));

    // Act
    engine.undo();

    // Assert
    expect(engine.state.total).toBe(0);
  });

  it('should_give_the_engine_no_undo_when_the_variant_has_none', () => {
    // Arrange
    const engine = new FakeVariantFactory(UndoLimit.none).createEngine(
      Seed.of(0),
      new GameEventBus(),
    );

    // Act
    engine.submitMove(FakeMove.adding(3));

    // Assert
    expect(engine.canUndo()).toBe(false);
  });

  it('should_publish_the_match_events_on_the_given_bus', () => {
    // Arrange
    const bus = new GameEventBus();
    const listener = new RecordingListener();
    bus.subscribe(listener);
    const engine = new FakeVariantFactory().createEngine(Seed.of(0), bus);

    // Act
    engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(listener.heard).toHaveLength(1);
  });
});
