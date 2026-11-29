import { Score } from '../shared/score';

/**
 * Memento of a match: its state and score at one moment. Both, because the score is not in the state.
 * Only GameEngine creates and restores them.
 */
export class Snapshot<TState> {
  constructor(
    readonly state: TState,
    readonly score: Score,
  ) {}
}
