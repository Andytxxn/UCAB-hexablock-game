import { Score } from '../shared/score';

/** The state and the score of a match at one moment. Both, because the score is not in the state. */
export class Snapshot<TState> {
  constructor(
    readonly state: TState,
    readonly score: Score,
  ) {}
}
