/** Memento of a match: its state and score at one moment. Both, because the score is not in the state. */
export interface Snapshot<TState> {
  readonly state: TState;
  readonly score: number;
}

/**
 * Memento originator: a match that can hand out a snapshot of itself and go back to one. Only
 * UndoableMatch uses it; the application never sees it (tests/architecture/single-entry-point).
 */
export interface IRestorable<TState> {
  snapshot(): Snapshot<TState>;
  restore(snapshot: Snapshot<TState>): void;
}
