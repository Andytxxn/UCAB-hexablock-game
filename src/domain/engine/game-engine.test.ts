import {
  FakeMove,
  FakeRules,
  FakeScoring,
  FakeState,
  PointsAdded,
} from '../../../tests/fakes/fake-variant';
import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { ElapsedTime } from '../shared/elapsed-time';
import { GameStatus } from '../shared/game-status';
import { UndoLimit } from '../shared/undo-limit';
import { GameEngine } from './game-engine';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { AcceptedTurn, RejectedTurn, RejectionReason } from './turn-result';

function newEngine(initial = new FakeState(), undoLimit = UndoLimit.none) {
  const bus = new GameEventBus();
  const listener = new RecordingListener();
  bus.subscribe(listener);
  const engine = new GameEngine(initial, new FakeRules(), new FakeScoring(), bus, undoLimit);
  return { engine, listener };
}

const withUndo = (limit = UndoLimit.unlimited) => newEngine(new FakeState(), limit).engine;

describe('GameEngine undo and redo', () => {
  it('should_return_to_the_state_and_score_before_the_move_when_undone', () => {
    // Arrange
    const engine = withUndo();
    engine.submitMove(FakeMove.adding(2));
    engine.submitMove(FakeMove.adding(5));

    // Act
    engine.undo();

    // Assert
    expect(engine.state.total).toBe(2);
    expect(engine.score.value).toBe(2);
  });

  it('should_return_to_the_state_and_score_after_the_move_when_redone', () => {
    // Arrange
    const engine = withUndo();
    engine.submitMove(FakeMove.adding(5));
    engine.undo();

    // Act
    engine.redo();

    // Assert
    expect(engine.state.total).toBe(5);
    expect(engine.score.value).toBe(5);
  });

  it('should_have_nothing_to_undo_when_no_move_was_played', () => {
    // Arrange
    const engine = withUndo();

    // Act
    const canUndo = engine.canUndo();

    // Assert
    expect(canUndo).toBe(false);
  });

  it('should_leave_the_match_untouched_when_undoing_with_nothing_to_undo', () => {
    // Arrange
    const engine = withUndo();

    // Act
    engine.undo();

    // Assert
    expect(engine.state.total).toBe(0);
  });

  it('should_not_record_a_rejected_move', () => {
    // Arrange
    const engine = withUndo();

    // Act
    engine.submitMove(FakeMove.invalid());

    // Assert
    expect(engine.canUndo()).toBe(false);
  });

  it('should_allow_redo_only_after_an_undo', () => {
    // Arrange
    const engine = withUndo();
    engine.submitMove(FakeMove.adding(1));
    const before = engine.canRedo();

    // Act
    engine.undo();

    // Assert
    expect(before).toBe(false);
    expect(engine.canRedo()).toBe(true);
  });

  it('should_forget_the_redo_when_a_new_move_is_played', () => {
    // Arrange
    const engine = withUndo();
    engine.submitMove(FakeMove.adding(1));
    engine.undo();

    // Act
    engine.submitMove(FakeMove.adding(3));

    // Assert
    expect(engine.canRedo()).toBe(false);
  });

  it('should_undo_no_further_than_its_limit', () => {
    // Arrange
    const engine = withUndo(UndoLimit.of(1));
    engine.submitMove(FakeMove.adding(2));
    engine.submitMove(FakeMove.adding(5));
    engine.undo();

    // Act
    engine.undo();

    // Assert
    expect(engine.state.total).toBe(2);
    expect(engine.canUndo()).toBe(false);
  });

  it('should_never_allow_undo_when_the_variant_has_no_undo', () => {
    // Arrange
    const engine = withUndo(UndoLimit.none);
    engine.submitMove(FakeMove.adding(4));

    // Act
    engine.undo();

    // Assert
    expect(engine.canUndo()).toBe(false);
    expect(engine.state.total).toBe(4);
  });

  it('should_be_playing_again_when_the_winning_move_is_undone', () => {
    // Arrange
    const engine = withUndo();
    engine.submitMove(FakeMove.winning());

    // Act
    engine.undo();

    // Assert
    expect(engine.status).toBe(GameStatus.playing);
    expect(engine.submitMove(FakeMove.adding(1))).toBeInstanceOf(AcceptedTurn);
  });
});

describe('GameEngine', () => {
  it('should_be_playing_with_zero_score_when_created', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const { status, score } = engine;

    // Assert
    expect(status).toBe(GameStatus.playing);
    expect(score.value).toBe(0);
  });

  it('should_keep_the_new_state_and_add_its_points_when_the_move_is_accepted', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result).toBeInstanceOf(AcceptedTurn);
    expect(engine.state.total).toBe(5);
    expect(engine.state.turn.value).toBe(1);
    expect(engine.score.value).toBe(5);
  });

  it('should_keep_state_and_score_when_the_move_is_invalid', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.adding(3));

    // Act
    const result = engine.submitMove(FakeMove.invalid());

    // Assert
    expect(result).toStrictEqual(new RejectedTurn(RejectionReason.invalidMove));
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
    expect(result).toStrictEqual(new RejectedTurn(RejectionReason.notPlaying));
    expect(engine.score.value).toBe(0);
  });

  it('should_still_report_playing_when_paused', () => {
    // Arrange
    const { engine } = newEngine();

    // Act
    engine.pause();

    // Assert
    expect(engine.status).toBe(GameStatus.playing);
  });

  it('should_keep_the_outcome_when_paused_after_the_end', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.losing());

    // Act
    engine.pause();

    // Assert
    expect(engine.status).toBe(GameStatus.lost);
  });

  it('should_accept_moves_again_when_resumed', () => {
    // Arrange
    const { engine } = newEngine();
    engine.pause();
    engine.resume();

    // Act
    const result = engine.submitMove(FakeMove.adding(5));

    // Assert
    expect(result).toBeInstanceOf(AcceptedTurn);
  });

  it('should_end_as_won_and_publish_game_won_when_the_move_wins', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.winning(2));

    // Assert
    expect(engine.status).toBe(GameStatus.won);
    expect(listener.heard).toStrictEqual([new PointsAdded(2), new GameWon()]);
  });

  it('should_end_as_lost_and_publish_game_lost_when_the_move_loses', () => {
    // Arrange
    const { engine, listener } = newEngine();

    // Act
    engine.submitMove(FakeMove.losing());

    // Assert
    expect(engine.status).toBe(GameStatus.lost);
    expect(listener.heard.at(-1)).toStrictEqual(new GameLost());
  });

  it('should_reject_moves_as_not_playing_when_the_match_is_over', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.losing());

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(result).toStrictEqual(new RejectedTurn(RejectionReason.notPlaying));
  });

  it('should_stay_over_when_resumed_after_the_end', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.winning());

    // Act
    engine.resume();

    // Assert
    expect(engine.submitMove(FakeMove.adding(1))).toStrictEqual(
      new RejectedTurn(RejectionReason.notPlaying),
    );
  });

  it('should_compute_the_final_score_from_the_score_and_the_elapsed_time', () => {
    // Arrange
    const { engine } = newEngine();
    engine.submitMove(FakeMove.winning(7));

    // Act
    const final = engine.finalScore(ElapsedTime.ofMillis(45_000));

    // Assert
    expect(final.score.value).toBe(7);
    expect(final.stars?.value).toBe(3);
  });

  it('should_start_from_the_status_of_the_initial_state', () => {
    // Arrange
    const { engine } = newEngine(new FakeState(0, GameStatus.won));

    // Act
    const result = engine.submitMove(FakeMove.adding(1));

    // Assert
    expect(engine.status).toBe(GameStatus.won);
    expect(result).toStrictEqual(new RejectedTurn(RejectionReason.notPlaying));
  });
});
