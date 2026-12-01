import { FakeClock } from '../../../tests/fakes/fake-clock';
import {
  FakeMove,
  FakeRules,
  FakeScoring,
  FakeState,
  PointsAdded,
} from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameEngine } from './game-engine';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { RejectionReason } from './turn-result';

function newEngine(initial = new FakeState(), scoring = new FakeScoring()) {
  const bus = new GameEventBus();
  const listener = new RecordingListener();
  bus.subscribe(listener);
  const engine = new GameEngine(initial, new FakeRules(), scoring, bus);
  return { engine, listener };
}

describe('GameEngine', () => {
  it('should_start_with_the_initial_stats_of_its_scoring_when_created', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const { stats } = engine;

    // Assert
    expect(stats.points).toBe(0);
    expect(stats.moves).toBe(0);
  });

  it('should_keep_the_new_state_and_update_the_stats_when_the_move_is_accepted', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result.accepted()).toBe(true);
    expect(engine.state.total).toBe(5);
    expect(engine.state.turn).toBe(1);
    expect(engine.stats.points).toBe(5);
    expect(engine.stats.moves).toBe(1);
  });

  it('should_keep_state_and_stats_when_the_move_is_invalid', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.adding(3));

    // Act
    const result = engine.submitMove(FakeMove.invalid());

    // Assert
    expect(result.rejectedFor(RejectionReason.InvalidMove)).toBe(true);
    expect(engine.state.total).toBe(3);
    expect(engine.stats.moves).toBe(1);
  });

  it('should_publish_the_turn_events_when_the_move_is_accepted', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.adding(4));

    // Assert
    expect(listener.heard).toStrictEqual([new PointsAdded(4)]);
  });

  it('should_publish_nothing_when_the_move_is_rejected', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.invalid());

    // Assert
    expect(listener.heard).toStrictEqual([]);
  });

  it('should_publish_the_end_the_rules_announce_when_the_move_wins', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.winning(2));

    // Assert
    expect(listener.heard).toStrictEqual([new PointsAdded(2), new GameWon()]);
  });

  it('should_publish_the_end_the_rules_announce_when_the_move_loses', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.losing());

    // Assert
    expect(listener.heard.at(-1)).toStrictEqual(new GameLost());
  });

  it('should_reject_moves_as_not_playing_when_the_rules_say_the_match_cannot_continue', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.losing());

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(result.rejectedFor(RejectionReason.NotPlaying)).toBe(true);
    expect(engine.stats.moves).toBe(1);
  });

  it('should_reject_every_move_when_the_initial_state_cannot_continue', () => {
    // Arrange
    const { engine } = newEngine(new FakeState(0, true));

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(result.rejectedFor(RejectionReason.NotPlaying)).toBe(true);
  });

  it('should_return_the_final_stats_of_its_scoring_when_asked', () => {
    // Arrange
    const { engine } = newEngine(new FakeState(), new FakeScoring(new FakeClock(1_000, 46_000)));
    engine.submitMove(FakeMove.winning(7));

    // Act
    const final = engine.finalStats();

    // Assert
    expect(final.points).toBe(7);
    expect(final.elapsedMs).toBe(45_000);
  });

  it('should_ignore_a_restore_when_the_match_cannot_continue', () => {
    // Arrange
    const { engine } = newEngine();
    const start = engine.snapshot();
    engine.submitMove(FakeMove.adding(3));
    engine.submitMove(FakeMove.losing());

    // Act
    engine.restore(start);

    // Assert
    expect(engine.state.total).toBe(3);
    expect(engine.stats.moves).toBe(2);
  });
});
