import { GameEvent } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { LinesCleared } from './lines-cleared';
import { LinesStats } from './lines-stats';
import { PiecePlaced } from './piece-placed';

/**
 * The score of Hexa Lines (LIN-08, team decision 2026-12-04): one point per cell placed, plus
 * `lineBonus × L × L × streak × streakMultiplier` when the turn clears L lines, where the streak counts the
 * clearing turns in a row, this one included. A turn that clears nothing ends the streak.
 */
export class LinesScoring implements IScoringPolicy<LinesStats> {
  constructor(
    private readonly lineBonus: number,
    private readonly streakMultiplier: number,
  ) {}

  initialStats(): LinesStats {
    return new LinesStats(0, 0);
  }

  update(stats: LinesStats, events: readonly GameEvent[]): LinesStats {
    // The turn's events mix kinds; each kind scores its own way.
    const cells = events
      .filter((e): e is PiecePlaced => e instanceof PiecePlaced)
      .reduce((sum, e) => sum + e.cells.length, 0);
    const lines = events
      .filter((e): e is LinesCleared => e instanceof LinesCleared)
      .reduce((sum, e) => sum + e.lines, 0);
    const streak = lines > 0 ? stats.streak + 1 : 0;
    return new LinesStats(
      stats.score + cells + this.lineBonus * lines * lines * streak * this.streakMultiplier,
      streak,
    );
  }

  afterRestore(_current: LinesStats, restored: LinesStats): LinesStats {
    return restored;
  }

  final(stats: LinesStats): LinesStats {
    return stats;
  }
}
