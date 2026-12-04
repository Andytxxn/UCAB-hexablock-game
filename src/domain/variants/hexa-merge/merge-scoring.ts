import { GameEvent } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { MergeState } from './merge-state';
import { MergeStats } from './merge-stats';
import { TilesMerged } from './tiles-merged';

/** The score of Hexa Merge: the sum of the values each merge produced (MRG-07). */
export class MergeScoring implements IScoringPolicy<MergeState, MergeStats> {
  initialStats(): MergeStats {
    return new MergeStats(0);
  }

  update(
    stats: MergeStats,
    _before: MergeState,
    _after: MergeState,
    events: readonly GameEvent[],
  ): MergeStats {
    // The turn's events mix kinds; only the merges score.
    const merges = events.filter((e): e is TilesMerged => e instanceof TilesMerged);
    return stats.plus(merges.reduce((sum, e) => sum + e.points, 0));
  }

  final(stats: MergeStats): MergeStats {
    return stats;
  }
}
