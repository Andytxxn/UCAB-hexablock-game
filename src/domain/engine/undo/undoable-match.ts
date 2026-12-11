import { Turn } from '../game-rules';
import { IMatch } from '../match';
import { IPlayable } from '../playable';
import { IMove } from '../move';
import { IRestorable, Snapshot } from './snapshot';
import { SnapshotHistory } from './snapshot-history';

/**
 * Decorator: adds undo and redo to the engine without the engine knowing. Every factory wraps its engine
 * with its variant's undo limit, so the application plays one kind of match; with a limit of 0 (Hexa Lines,
 * Hexa Sort) the history keeps nothing and there is never anything to undo.
 *
 * It is also the Memento caretaker's owner: before and after each accepted move it takes a snapshot of the
 * wrapped match (state and stats) and records both. Undo restores the "before", redo the "after", so redo
 * never replays a random draw; whether an undone move still counts in the stats is the scoring policy's call.
 */
export class UndoableMatch<TMove extends IMove, TState, TStats> implements IMatch<
  TMove,
  TState,
  TStats
> {
  private readonly history: SnapshotHistory<Snapshot<TState, TStats>>;

  constructor(
    private readonly inner: IPlayable<TMove, TState, TStats> & IRestorable<TState, TStats>,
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

  submitMove(move: TMove): Turn<TState> | undefined {
    const before = this.inner.snapshot();
    const turn = this.inner.submitMove(move);
    if (turn) this.history.record(before, this.inner.snapshot());
    return turn;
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
