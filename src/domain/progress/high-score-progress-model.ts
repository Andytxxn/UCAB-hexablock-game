import { IComparable } from './comparable';
import { EndlessProgress } from './endless-progress';
import { IProgressModel } from './progress-model';

/**
 * The progress model of the endless variants (Hexa Lines, Hexa Merge): it keeps the stats of the best match.
 * The stats rank themselves, so a tie keeps the match that set the record first.
 */
export class HighScoreProgressModel<TStats extends IComparable<TStats>> implements IProgressModel<
  EndlessProgress<TStats>,
  TStats
> {
  empty(): EndlessProgress<TStats> {
    return {};
  }

  record(progress: EndlessProgress<TStats>, stats: TStats): EndlessProgress<TStats> {
    const { best } = progress;
    return best && !stats.isBetterThan(best) ? progress : { best: stats };
  }
}
