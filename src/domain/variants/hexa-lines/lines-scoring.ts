import { GameEvent } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { ILinesEventVisitor } from './lines-event-visitor';
import { LinesStats } from './lines-stats';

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
    let cells = 0;
    let lines = 0;
    const tally: ILinesEventVisitor = {
      piecePlaced: (e) => void (cells += e.cells.length),
      linesCleared: (e) => void (lines += e.lines),
    };
    events.forEach((e) => e.accept(tally));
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
