import { FakeMove, FakeRules, FakeScoring, FakeState } from '../../../tests/fakes/fake-variant';

import { UndoLimit } from '../shared/undo-limit';
import { CommandHistory } from './command-history';
import { GameEngine } from './game-engine';
import { GameEventBus } from './game-event-bus';
import { MoveCommand } from './move-command';

function newMatch(limit = UndoLimit.unlimited) {
  const engine = new GameEngine(
    new FakeState(),
    new FakeRules(),
    new FakeScoring(),
    new GameEventBus(),
  );
  const history = new CommandHistory<string, FakeMove, FakeState>(limit);
  const play = (move: FakeMove) => history.run(new MoveCommand(move, engine));
  return { engine, history, play };
}

describe('CommandHistory', () => {
  it('should_return_to_the_state_and_score_before_the_move_when_undone', () => {
    // Arrange
    const { engine, history, play } = newMatch();
    play(FakeMove.adding(2));
    play(FakeMove.adding(5));

    // Act
    history.undo();

    // Assert
    expect(engine.state.total).toBe(2);
    expect(engine.score.value).toBe(2);
  });

  it('should_return_to_the_state_and_score_after_the_move_when_redone', () => {
    // Arrange
    const { engine, history, play } = newMatch();
    play(FakeMove.adding(5));
    history.undo();

    // Act
    history.redo();

    // Assert
    expect(engine.state.total).toBe(5);
    expect(engine.score.value).toBe(5);
  });

  it('should_have_nothing_to_undo_when_no_move_was_run', () => {
    // Arrange
    const { history } = newMatch();

    // Act
    const canUndo = history.canUndo();

    // Assert
    expect(canUndo).toBe(false);
  });

  it('should_leave_the_match_untouched_when_undoing_with_nothing_to_undo', () => {
    // Arrange
    const { engine, history } = newMatch();

    // Act
    history.undo();

    // Assert
    expect(engine.state.total).toBe(0);
  });

  it('should_not_record_a_rejected_move', () => {
    // Arrange
    const { history, play } = newMatch();

    // Act
    play(FakeMove.invalid());

    // Assert
    expect(history.canUndo()).toBe(false);
  });

  it('should_allow_redo_only_after_an_undo', () => {
    // Arrange
    const { history, play } = newMatch();
    play(FakeMove.adding(1));
    const before = history.canRedo();

    // Act
    history.undo();

    // Assert
    expect(before).toBe(false);
    expect(history.canRedo()).toBe(true);
  });

  it('should_forget_the_redo_when_a_new_move_is_run', () => {
    // Arrange
    const { history, play } = newMatch();
    play(FakeMove.adding(1));
    history.undo();

    // Act
    play(FakeMove.adding(3));

    // Assert
    expect(history.canRedo()).toBe(false);
  });

  it('should_undo_no_further_than_its_limit', () => {
    // Arrange
    const { engine, history, play } = newMatch(UndoLimit.of(1));
    play(FakeMove.adding(2));
    play(FakeMove.adding(5));
    history.undo();

    // Act
    history.undo();

    // Assert
    expect(engine.state.total).toBe(2);
    expect(history.canUndo()).toBe(false);
  });

  it('should_resume_the_match_when_the_winning_move_is_undone', () => {
    // Arrange
    const { engine, history, play } = newMatch();
    play(FakeMove.winning());

    // Act
    history.undo();

    // Assert
    expect(engine.status.isOver()).toBe(false);
  });
});
