import { GameEvent, GameWon } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { LevelState } from '../../progress/level-state';
import { SortStats } from './sort-stats';
import { StackCleared } from './stack-cleared';
import { TokensTransferred } from './tokens-transferred';

/** Points per token, by what happened to it. */
export interface SortPoints {
  readonly clearedToken: number;
  readonly transferredToken: number;
}

/**
 * The score of Hexa Sort (FUN-06, team decision 2026-12-04): points for every token a cascade transfers and
 * for every token of a cleared stack, so a stack of 10 is worth 100 with the default points. Winning marks
 * the level completed.
 */
export class SortScoring implements IScoringPolicy<SortStats> {
  constructor(
    private readonly level: number,
    private readonly points: SortPoints,
  ) {}

  initialStats(): SortStats {
    return new SortStats(this.level, LevelState.Unlocked, 0);
  }

  update(stats: SortStats, events: readonly GameEvent[]): SortStats {
    // The turn's events mix kinds; each kind scores its own way.
    const transferred = events
      .filter((e): e is TokensTransferred => e instanceof TokensTransferred)
      .reduce((sum, e) => sum + e.tokens, 0);
    const cleared = events
      .filter((e): e is StackCleared => e instanceof StackCleared)
      .reduce((sum, e) => sum + e.tokens, 0);
    const won = events.some((e) => e instanceof GameWon);
    return new SortStats(
      stats.number,
      won ? LevelState.Completed : stats.state,
      stats.score + transferred * this.points.transferredToken + cleared * this.points.clearedToken,
    );
  }

  afterRestore(_current: SortStats, restored: SortStats): SortStats {
    return restored;
  }

  final(stats: SortStats): SortStats {
    return stats;
  }
}
