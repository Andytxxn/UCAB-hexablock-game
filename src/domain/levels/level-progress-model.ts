import { IProgressModel } from '../progress/progress-model';
import { LevelProgress } from './level-progress';
import { LevelRecord } from './level-record';
import { ILevelRecordOrder } from './level-record-order';

/**
 * The progress model of the level-based variants (Hexa Fit, Hexa Sort): one record per level, the best
 * result on it as ranked by the given order. The match's stats are the record: they carry their level
 * number and whether the level was completed.
 */
export class LevelProgressModel<TRecord extends LevelRecord> implements IProgressModel<
  LevelProgress<TRecord>,
  TRecord
> {
  constructor(private readonly order: ILevelRecordOrder<TRecord>) {}

  empty(): LevelProgress<TRecord> {
    return { levels: [] };
  }

  record(progress: LevelProgress<TRecord>, stats: TRecord): LevelProgress<TRecord> {
    const current = progress.levels.find(({ number }) => number === stats.number);
    if (current && !this.order.isBetter(stats, current)) {
      return progress;
    }
    const others = progress.levels.filter((record) => record !== current);
    return { levels: [...others, stats].sort((a, b) => a.number - b.number) };
  }
}
