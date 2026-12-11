/** One accepted move, as the match looked before and after it. */
interface MoveRecord<TSnapshot> {
  readonly before: TSnapshot;
  readonly after: TSnapshot;
}

/**
 * Memento caretaker, owned by UndoableMatch: the snapshots of the moves that can still be undone or redone,
 * bounded by the variant's undo limit (unlimited in Hexa Fit, one in Hexa Merge, none in Hexa Lines and
 * Hexa Sort).
 * It never looks inside a snapshot; the decorator hands them back to the engine to restore.
 */
export class SnapshotHistory<TSnapshot> {
  private done: readonly MoveRecord<TSnapshot>[] = [];
  private undone: MoveRecord<TSnapshot>[] = [];

  /** 0 keeps nothing, Infinity keeps every move. */
  constructor(private readonly limit: number) {}

  /** A new move forgets whatever could be redone. */
  record(before: TSnapshot, after: TSnapshot): void {
    const done = [...this.done, { before, after }];
    this.done = done.slice(Math.max(0, done.length - this.limit));
    this.undone = [];
  }

  /** The snapshot to go back to. Ask `canUndo` first: with nothing to undo it throws. */
  undo(): TSnapshot {
    const last = this.done.at(-1);
    if (!last) throw new RangeError('Nothing to undo');
    this.done = this.done.slice(0, -1);
    this.undone.push(last);
    return last.before;
  }

  /** The snapshot to go forward to. Ask `canRedo` first: with nothing to redo it throws. */
  redo(): TSnapshot {
    const next = this.undone.pop();
    if (!next) throw new RangeError('Nothing to redo');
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
