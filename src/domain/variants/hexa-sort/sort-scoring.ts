import { GameEvent } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { LevelState } from '../../progress/level-state';
import { ISortEventVisitor } from './sort-event-visitor';
import { SortStats } from './sort-stats';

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
    const turn = { transferred: 0, cleared: 0, won: false };
    const tally: ISortEventVisitor = {
      tokensTransferred: (e) => void (turn.transferred += e.tokens),
      stackCleared: (e) => void (turn.cleared += e.tokens),
      gameWon: () => void (turn.won = true),
    };
    events.forEach((e) => e.accept(tally));
    return new SortStats(
      stats.number,
      turn.won ? LevelState.Completed : stats.state,
      stats.score +
        turn.transferred * this.points.transferredToken +
        turn.cleared * this.points.clearedToken,
    );
  }

  afterRestore(_current: SortStats, restored: SortStats): SortStats {
    return restored;
  }

  final(stats: SortStats): SortStats {
    return stats;
  }
}
