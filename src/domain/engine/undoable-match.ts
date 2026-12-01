import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { IMatch } from './match';
import { IMove } from './move';
import { IRestorable } from './snapshot';
import { SnapshotHistory } from './snapshot-history';
import { TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/**
 * Decorator: adds undo and redo to a match without the engine knowing. Only the factories of variants
 * with an undo limit above zero wrap their engine (Hexa Fit, Hexa Merge), so Lines and Sort carry no undo.
 *
 * It is also the Memento caretaker's owner: before and after each accepted move it takes a snapshot of the
 * wrapped match and records both. Undo restores the "before", redo the "after", so redo never replays a
 * random draw.
 */
export class UndoableMatch<TMove extends IMove, TState>
  implements IMatch<TMove, TState>, IUndoable
{
  private readonly history: SnapshotHistory<TState>;

  constructor(
    private readonly inner: IMatch<TMove, TState> & IRestorable<TState>,
    limit: number,
  ) {
    this.history = new SnapshotHistory(limit);
  }

  get state(): TState {
    return this.inner.state;
  }

  get score(): Score {
    return this.inner.score;
  }

  get status(): GameStatus {
    return this.inner.status;
  }

  submitMove(move: TMove): TurnResult<TState> {
    const before = this.inner.snapshot();
    const result = this.inner.submitMove(move);
    if (result.accepted()) {
      this.history.record(before, this.inner.snapshot());
    }
    return result;
  }

  pause(): void {
    this.inner.pause();
  }

  resume(): void {
    this.inner.resume();
  }

  finalScore(elapsedMs: number): FinalScore {
    return this.inner.finalScore(elapsedMs);
  }

  /** Nothing to undo, or a paused or finished match, leaves the match and the history as they are. */
  undo(): void {
    if (this.canUndo()) this.inner.restore(this.history.undo()!);
  }

  redo(): void {
    if (this.canRedo()) this.inner.restore(this.history.redo()!);
  }

  canUndo(): boolean {
    return this.inner.canRestore() && this.history.canUndo();
  }

  canRedo(): boolean {
    return this.inner.canRestore() && this.history.canRedo();
  }
}
