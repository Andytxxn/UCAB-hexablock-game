import { GameId } from '../shared/game-id';
import { IComparable } from './comparable';
import { LevelProgress } from './level-progress';
import { LevelRecord } from './level-record';
import { IProgressModel } from './progress-model';

/**
 * The progress model of the level-based variants (Hexa Fit, Hexa Sort): one record per level, the best
 * result on it. The match's stats are the record: they carry their level number and state, and rank
 * themselves, so each variant decides which result on a level is better.
 */
export class LevelProgressModel<
  TStats extends LevelRecord & IComparable<TStats>,
> implements IProgressModel<LevelProgress<TStats>, TStats> {
  empty(gameId: GameId): LevelProgress<TStats> {
    return { gameId, levels: [] };
  }

  record(progress: LevelProgress<TStats>, stats: TStats): LevelProgress<TStats> {
    const current = this.bestFor(progress, stats);
    if (current && !stats.isBetterThan(current)) {
      return progress;
    }
    const others = progress.levels.filter((record) => record !== current);
    return { ...progress, levels: [...others, stats].sort((a, b) => a.number - b.number) };
  }

  /** The record of the level the match is played on. */
  bestFor(progress: LevelProgress<TStats>, stats: TStats): TStats | undefined {
    return progress.levels.find(({ number }) => number === stats.number);
  }
}
