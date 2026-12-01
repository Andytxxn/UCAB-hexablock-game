import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';

import { GameStatus } from '../shared/game-status';
import { GameEventBus } from './game-event-bus';

/** A match of the fake variant with the given undo limit, through its factory like the application. */
function undoable(limit = Infinity) {
  const { match, undo } = new FakeVariantFactory(limit).createMatch(0, new GameEventBus());
  if (!undo) throw new Error('A variant with an undo limit above 0 must return an undo');
  return { match, undo };
}

describe('UndoableMatch', () => {
  it('should_return_to_the_state_and_score_before_the_move_when_undone', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(2));
    match.submitMove(FakeMove.adding(5));

    // Act
    undo.undo();

    // Assert
    expect(match.state.total).toBe(2);
    expect(match.score.value).toBe(2);
  });

  it('should_return_to_the_state_and_score_after_the_move_when_redone', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(5));
    undo.undo();

    // Act
    undo.redo();

    // Assert
    expect(match.state.total).toBe(5);
    expect(match.score.value).toBe(5);
  });

  it('should_have_nothing_to_undo_when_no_move_was_played', () => {
    // Arrange
    const { undo } = undoable();

    // Act
    const canUndo = undo.canUndo();

    // Assert
    expect(canUndo).toBe(false);
  });

  it('should_leave_the_match_untouched_when_undoing_with_nothing_to_undo', () => {
    // Arrange
    const { match, undo } = undoable();

    // Act
    undo.undo();

    // Assert
    expect(match.state.total).toBe(0);
  });

  it('should_not_record_a_rejected_move', () => {
    // Arrange
    const { match, undo } = undoable();

    // Act
    match.submitMove(FakeMove.invalid());

    // Assert
    expect(undo.canUndo()).toBe(false);
  });

  it('should_allow_redo_only_after_an_undo', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(1));
    const before = undo.canRedo();

    // Act
    undo.undo();

    // Assert
    expect(before).toBe(false);
    expect(undo.canRedo()).toBe(true);
  });

  it('should_forget_the_redo_when_a_new_move_is_played', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(1));
    undo.undo();

    // Act
    match.submitMove(FakeMove.adding(3));

    // Assert
    expect(undo.canRedo()).toBe(false);
  });

  it('should_undo_no_further_than_its_limit', () => {
    // Arrange
    const { match, undo } = undoable(1);
    match.submitMove(FakeMove.adding(2));
    match.submitMove(FakeMove.adding(5));
    undo.undo();

    // Act
    undo.undo();

    // Assert
    expect(match.state.total).toBe(2);
    expect(undo.canUndo()).toBe(false);
  });

  it('should_not_undo_the_winning_move_when_the_match_is_won', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.winning(4));

    // Act
    undo.undo();

    // Assert
    expect(match.status).toBe(GameStatus.Won);
    expect(match.score.value).toBe(4);
    expect(undo.canUndo()).toBe(false);
  });

  it('should_not_undo_the_losing_move_when_the_match_is_lost', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(2));
    match.submitMove(FakeMove.losing());

    // Act
    undo.undo();

    // Assert
    expect(match.status).toBe(GameStatus.Lost);
    expect(undo.canUndo()).toBe(false);
  });

  it('should_undo_every_move_when_the_limit_is_unlimited', () => {
    // Arrange
    const { match, undo } = undoable(Infinity);
    [1, 1, 1].forEach((points) => match.submitMove(FakeMove.adding(points)));

    // Act
    [1, 2, 3].forEach(() => undo.undo());

    // Assert
    expect(match.score.value).toBe(0);
    expect(undo.canUndo()).toBe(false);
  });

  it('should_not_undo_while_paused', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(1));
    match.pause();

    // Act
    undo.undo();

    // Assert
    expect(match.score.value).toBe(1);
    expect(undo.canUndo()).toBe(false);
  });

  it('should_not_redo_while_paused', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(1));
    undo.undo();
    match.pause();

    // Act
    undo.redo();

    // Assert
    expect(match.score.value).toBe(0);
    expect(undo.canRedo()).toBe(false);
  });

  it('should_undo_the_same_move_after_resuming_when_undo_was_refused_while_paused', () => {
    // Arrange
    const { match, undo } = undoable();
    match.submitMove(FakeMove.adding(2));
    match.submitMove(FakeMove.adding(5));
    match.pause();
    undo.undo();
    match.resume();

    // Act
    undo.undo();

    // Assert
    expect(match.score.value).toBe(2);
  });
});
