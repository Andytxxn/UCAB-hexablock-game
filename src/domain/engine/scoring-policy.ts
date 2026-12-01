import { FinalScore } from '../shared/final-score';
import { Score } from '../shared/score';
import { GameEvent } from './game-event';

/** Strategy: how a variant scores. Kept apart from the rules so it can be swapped without touching them. */
export interface IScoringPolicy<TState> {
  /** Points earned by one accepted turn, never negative. */
  points(before: TState, after: TState, events: readonly GameEvent[]): number;
  finalScore(end: TState, score: Score, elapsedMs: number): FinalScore;
}
