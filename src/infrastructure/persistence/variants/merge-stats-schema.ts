import { z } from 'zod';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';

/** Hexa Merge's stats on the device: its score. */
export const mergeStatsSchema = z
  .object({ score: z.number() })
  .transform(({ score }) => new MergeStats(score));
