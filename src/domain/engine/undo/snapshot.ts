/** Memento of a match: its state and stats at one moment. Both, because the stats are not in the state. */
export interface Snapshot<TState, TStats> {
  readonly state: TState;
  readonly stats: TStats;
}

/**
 * Memento originator: a match that can hand out a snapshot of itself and go back to one. Only
 * UndoableMatch uses it; the application never sees it (tests/architecture/single-entry-point).
 */
export interface IRestorable<TState, TStats> {
  snapshot(): Snapshot<TState, TStats>;
  /** False once the match is over: a restore then does nothing. */
  canRestore(): boolean;
  restore(snapshot: Snapshot<TState, TStats>): void;
}
