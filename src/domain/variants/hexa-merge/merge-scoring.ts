import { GameEvent } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { IMergeEventVisitor } from './merge-event-visitor';
import { MergeStats } from './merge-stats';

/** The score of Hexa Merge: the sum of the values each merge produced (MRG-07). */
export class MergeScoring implements IScoringPolicy<MergeStats> {
  initialStats(): MergeStats {
    return new MergeStats(0);
  }

  update(stats: MergeStats, events: readonly GameEvent[]): MergeStats {
    // The turn's events mix kinds; only the merges score.
    let points = 0;
    const tally: IMergeEventVisitor = { tilesMerged: (e) => void (points += e.points) };
    events.forEach((e) => e.accept(tally));
    return stats.plus(points);
  }

  afterRestore(_current: MergeStats, restored: MergeStats): MergeStats {
    return restored;
  }

  final(stats: MergeStats): MergeStats {
    return stats;
  }
}
