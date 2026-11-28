import { ElapsedTime } from '../shared/elapsed-time';
import { FinalScore } from '../shared/final-score';
import { Points, Score } from '../shared/score';
import { GameEvent } from './game-event';

/** Strategy: how a variant scores. Kept apart from the rules so it can be swapped without touching them. */
export interface IScoringPolicy<TState> {
  points(before: TState, after: TState, events: readonly GameEvent[]): Points;
  finalScore(end: TState, score: Score, elapsed: ElapsedTime): FinalScore;
}
