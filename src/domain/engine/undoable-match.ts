import { IMatch } from './match';
import { IMove } from './move';
import { IRestorable, Snapshot } from './snapshot';
import { SnapshotHistory } from './snapshot-history';
import { TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/**
 * Decorator: adds undo and redo to a match without the engine knowing. Only the factories of variants
 * with an undo limit above zero wrap their engine (Hexa Fit, Hexa Merge), so Lines and Sort carry no undo.
 *
 * It is also the Memento caretaker's owner: before and after each accepted move it takes a snapshot of the
 * wrapped match (state and stats) and records both. Undo restores the "before", redo the "after", so redo
 * never replays a random draw, and an undone move is no longer counted in the stats.
 */
export class UndoableMatch<TMove extends IMove, TState, TStats>
  implements IMatch<TMove, TState, TStats>, IUndoable
{
  private readonly history: SnapshotHistory<Snapshot<TState, TStats>>;

  constructor(
    private readonly inner: IMatch<TMove, TState, TStats> & IRestorable<TState, TStats>,
    limit: number,
  ) {
    this.history = new SnapshotHistory(limit);
  }

  get state(): TState {
    return this.inner.state;
  }

  get stats(): TStats {
    return this.inner.stats;
  }

  submitMove(move: TMove): TurnResult {
    const before = this.inner.snapshot();
    const result = this.inner.submitMove(move);
    if (result.accepted()) {
      this.history.record(before, this.inner.snapshot());
    }
    return result;
  }

  finalStats(): TStats {
    return this.inner.finalStats();
  }

  /** Nothing to undo, or a match that is over, leaves the match and the history as they are. */
  undo(): void {
    if (this.canUndo()) this.inner.restore(this.history.undo());
  }

  redo(): void {
    if (this.canRedo()) this.inner.restore(this.history.redo());
  }

  canUndo(): boolean {
    return this.inner.canRestore() && this.history.canUndo();
  }

  canRedo(): boolean {
    return this.inner.canRestore() && this.history.canRedo();
  }
}
