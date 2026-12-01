import { Score } from '../shared/score';

/** Memento of a match: its state and score at one moment. Both, because the score is not in the state. */
export interface Snapshot<TState> {
  readonly state: TState;
  readonly score: Score;
}

/**
 * Memento originator: a match that can hand out a snapshot of itself and go back to one. Only
 * UndoableMatch uses it; the application never sees it (tests/architecture/single-entry-point).
 */
export interface IRestorable<TState> {
  snapshot(): Snapshot<TState>;
  /** False while the match is paused or over: a restore then does nothing. */
  canRestore(): boolean;
  restore(snapshot: Snapshot<TState>): void;
}
