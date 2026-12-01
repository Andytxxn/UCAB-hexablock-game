import { Snapshot } from './snapshot';

/** One accepted move, as the match looked before and after it. */
interface MoveRecord<TState> {
  readonly before: Snapshot<TState>;
  readonly after: Snapshot<TState>;
}

/**
 * Memento caretaker, owned by UndoableMatch: the snapshots of the moves that can still be undone or redone,
 * bounded by the variant's undo limit (unlimited in Hexa Fit, one in Hexa Merge).
 * It never looks inside a snapshot; the decorator hands them back to the engine to restore.
 */
export class SnapshotHistory<TState> {
  private done: readonly MoveRecord<TState>[] = [];
  private undone: MoveRecord<TState>[] = [];

  /** 0 keeps nothing, Infinity keeps every move. */
  constructor(private readonly limit: number) {}

  /** A new move forgets whatever could be redone. */
  record(before: Snapshot<TState>, after: Snapshot<TState>): void {
    const done = [...this.done, { before, after }];
    this.done = done.slice(Math.max(0, done.length - this.limit));
    this.undone = [];
  }

  /** The snapshot to go back to, or null when there is nothing to undo. */
  undo(): Snapshot<TState> | null {
    const last = this.done.at(-1);
    if (!last) return null;
    this.done = this.done.slice(0, -1);
    this.undone.push(last);
    return last.before;
  }

  /** The snapshot to go forward to, or null when there is nothing to redo. */
  redo(): Snapshot<TState> | null {
    const next = this.undone.pop();
    if (!next) return null;
    this.done = [...this.done, next];
    return next.after;
  }

  canUndo(): boolean {
    return this.done.length > 0;
  }

  canRedo(): boolean {
    return this.undone.length > 0;
  }
}
