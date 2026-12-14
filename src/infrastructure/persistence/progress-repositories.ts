import { z } from 'zod';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { IComparable } from '@/domain/progress/comparable';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { HighScoreProgressModel } from '@/domain/progress/high-score-progress-model';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelProgressModel } from '@/domain/progress/level-progress-model';
import { LevelRecord } from '@/domain/progress/level-record';
import { JsonProgressSerializer } from './json-progress-serializer';
import { ProgressDatabase } from './progress-database';
import { endlessProgressSchema, levelProgressSchema } from './progress-schemas';
import { SqliteProgressRepository } from './sqlite-progress-repository';

/**
 * The SQLite repository of each shape of progress, given only the schema of a variant's stats. The app and the
 * integration tests build their repositories here, so both store progress the same way.
 */

export const endlessProgressRepository = <TStats extends IComparable<TStats>>(
  database: () => Promise<ProgressDatabase>,
  stats: z.ZodType<TStats>,
): IProgressRepository<EndlessProgress<TStats>> =>
  new SqliteProgressRepository(
    database,
    new JsonProgressSerializer(endlessProgressSchema(stats)),
    (gameId) => new HighScoreProgressModel<TStats>().empty(gameId),
  );

export const levelProgressRepository = <TStats extends LevelRecord & IComparable<TStats>>(
  database: () => Promise<ProgressDatabase>,
  stats: z.ZodType<TStats>,
): IProgressRepository<LevelProgress<TStats>> =>
  new SqliteProgressRepository(
    database,
    new JsonProgressSerializer(levelProgressSchema(stats)),
    (gameId) => new LevelProgressModel<TStats>().empty(gameId),
  );
