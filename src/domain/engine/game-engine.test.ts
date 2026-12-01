import {
  FakeMove,
  FakeRules,
  FakeScoring,
  FakeState,
  PointsAdded,
} from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameStatus } from '../shared/game-status';
import { GameEngine } from './game-engine';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { RejectionReason } from './turn-result';

function newEngine(initial = new FakeState()) {
  const bus = new GameEventBus();
  const listener = new RecordingListener();
  bus.subscribe(listener);
  const engine = new GameEngine(initial, new FakeRules(), new FakeScoring(), bus);
  return { engine, listener };
}

describe('GameEngine', () => {
  it('should_be_playing_with_zero_score_when_created', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const { status, score } = engine;

    // Assert
    expect(status).toBe(GameStatus.Playing);
    expect(score.value).toBe(0);
  });

  it('should_keep_the_new_state_and_add_its_points_when_the_move_is_accepted', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result.accepted()).toBe(true);
    expect(engine.state.total).toBe(5);
    expect(engine.state.turn).toBe(1);
    expect(engine.score.value).toBe(5);
  });

  it('should_keep_state_and_score_when_the_move_is_invalid', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.adding(3));

    // Act
    const result = engine.submitMove(FakeMove.invalid());

    // Assert
    expect(result.reason).toBe(RejectionReason.InvalidMove);
    expect(engine.state.total).toBe(3);
    expect(engine.score.value).toBe(3);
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

  it('should_reject_moves_as_not_playing_when_paused', () => {
    // Arrange
    const { engine } = newEngine();
    engine.pause();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result.reason).toBe(RejectionReason.NotPlaying);
    expect(engine.score.value).toBe(0);
  });

  it('should_still_report_playing_when_paused', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    engine.pause();

    // Assert
    expect(engine.status).toBe(GameStatus.Playing);
  });

  it('should_keep_the_outcome_when_paused_after_the_end', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.losing());

    // Act
    engine.pause();

    // Assert
    expect(engine.status).toBe(GameStatus.Lost);
  });

  it('should_accept_moves_again_when_resumed', () => {
    // Arrange
    const { engine } = newEngine();
    engine.pause();
    engine.resume();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result.accepted()).toBe(true);
  });

  it('should_end_as_won_and_publish_game_won_when_the_move_wins', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.winning(2));

    // Assert
    expect(engine.status).toBe(GameStatus.Won);
    expect(listener.heard).toStrictEqual([new PointsAdded(2), new GameWon()]);
  });

  it('should_end_as_lost_and_publish_game_lost_when_the_move_loses', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.losing());

    // Assert
    expect(engine.status).toBe(GameStatus.Lost);
    expect(listener.heard.at(-1)).toStrictEqual(new GameLost());
  });

  it('should_reject_moves_as_not_playing_when_the_match_is_over', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.losing());

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(result.reason).toBe(RejectionReason.NotPlaying);
  });

  it('should_stay_over_when_resumed_after_the_end', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.winning());

    // Act
    engine.resume();

    // Assert
    expect(engine.submitMove(FakeMove.adding(1)).reason).toBe(RejectionReason.NotPlaying);
  });

  it('should_compute_the_final_score_from_the_score_and_the_elapsed_time', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.winning(7));

    // Act
    const final = engine.finalScore(45_000);

    // Assert
    expect(final.score).toBe(7);
    expect(final.stars).toBe(3);
  });

  it('should_start_from_the_status_of_the_initial_state', () => {
    // Arrange
    const { engine } = newEngine(new FakeState(0, GameStatus.Won));

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(engine.status).toBe(GameStatus.Won);
    expect(result.reason).toBe(RejectionReason.NotPlaying);
  });

  it('should_ignore_a_restore_when_the_match_is_not_playing', () => {
    // Arrange
    const { engine } = newEngine();
    const start = engine.snapshot();
    engine.submitMove(FakeMove.adding(3));
    engine.pause();

    // Act
    engine.restore(start);

    // Assert
    expect(engine.state.total).toBe(3);
    expect(engine.score.value).toBe(3);
  });
});
