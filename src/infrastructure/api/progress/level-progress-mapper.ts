import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { GameId } from '@/domain/shared/game-id';
import { LevelRecordDto, ProgressDto } from './progress-dto';
import { IProgressMapper } from './progress-mapper';
import { LevelStatsCodec } from './stats-codecs';

/**
 * Level-based progress (Hexa Fit, Hexa Sort) as the API's level records. `TStats extends LevelRecord`
 * because the mapper reads each record's number and state itself; the variant's codec adds what it measures.
 * The API merges stars and best score separately, so a record that comes back may join the stars of one
 * match with the score of another (accepted by the team).
 */
export class LevelProgressMapper<TStats extends LevelRecord> implements IProgressMapper<
  LevelProgress<TStats>
> {
  constructor(private readonly codec: LevelStatsCodec<TStats>) {}

  toDto({ levels }: LevelProgress<TStats>): ProgressDto {
    return { highScore: 0, records: levels.map((stats) => this.recordOf(stats)) };
  }

  fromDto(gameId: GameId, { records }: ProgressDto): LevelProgress<TStats> {
    const levels = [...records]
      .sort((a, b) => a.number - b.number)
      .map((record) => this.statsOf(record));
    return { gameId, levels };
  }

  private recordOf(stats: TStats): LevelRecordDto {
    return {
      number: stats.number,
      stars: this.codec.starsOf(stats),
      bestScore: this.codec.scoreOf(stats),
      completed: stats.state === LevelState.Completed,
    };
  }

  private statsOf({ number, stars, bestScore, completed }: LevelRecordDto): TStats {
    const state = completed ? LevelState.Completed : LevelState.Unlocked;
    return this.codec.fromResult({ number, state, stars, score: bestScore });
  }
}
