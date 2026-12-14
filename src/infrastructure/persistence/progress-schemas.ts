import { z } from 'zod';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelRecord } from '@/domain/progress/level-record';

/**
 * The two shapes of progress on the device, written once. A variant only gives the schema of its stats, which
 * reads every field and rebuilds its stats class.
 */

/** Endless progress (Hexa Lines, Hexa Merge): `best` is absent until a first match ends. */
export const endlessProgressSchema = <TStats>(
  stats: z.ZodType<TStats>,
): z.ZodType<EndlessProgress<TStats>> => z.object({ gameId: z.string(), best: stats.optional() });

/** Level-based progress (Hexa Fit, Hexa Sort): one record per level played. */
export const levelProgressSchema = <TStats extends LevelRecord>(
  stats: z.ZodType<TStats>,
): z.ZodType<LevelProgress<TStats>> => z.object({ gameId: z.string(), levels: z.array(stats) });
