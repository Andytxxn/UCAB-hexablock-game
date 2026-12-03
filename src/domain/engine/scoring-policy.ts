import { GameEvent } from './game-event';

/**
 * Strategy: how a variant scores. Kept apart from the rules so it can be swapped without touching them.
 * `TStats` is whatever the variant measures (score, stars, moves, time); the engine holds it without
 * looking inside. The policy keeps nothing between calls: each method returns new stats.
 *
 * It scores from the turn's events alone, not from the states (team decision 2026-12-03): the rules put in
 * the events everything a score needs, so ENG-06's `IScoringPolicy<TState>` takes no state type.
 */
export interface IScoringPolicy<TStats> {
  /** The stats of a match that has just started. */
  initialStats(): TStats;
  /** The stats after one accepted turn. */
  update(stats: TStats, events: readonly GameEvent[]): TStats;
  /** The stats of the match as it ends now (for example with its elapsed time). */
  final(stats: TStats): TStats;
}
