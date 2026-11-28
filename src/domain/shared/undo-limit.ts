import { InvalidValueError } from './invalid-value-error';

/** How many moves a variant lets the player undo: none, a fixed number, or unlimited. */
export class UndoLimit {
  /** null means unlimited. */
  private constructor(private readonly max: number | null) {}

  static readonly none = new UndoLimit(0);
  static readonly unlimited = new UndoLimit(null);

  static of(max: number): UndoLimit {
    if (!Number.isInteger(max) || max < 1) {
      throw new InvalidValueError(`A bounded undo limit must be an integer >= 1, got ${max}`);
    }
    return new UndoLimit(max);
  }

  allowsUndo(): boolean {
    return this.max !== 0;
  }

  /** The most recent items that fit in the limit, oldest first. */
  keepLatest<T>(items: readonly T[]): readonly T[] {
    return this.max === null ? items : items.slice(Math.max(0, items.length - this.max));
  }
}
