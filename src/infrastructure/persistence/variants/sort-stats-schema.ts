import { z } from 'zod';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { recordStateSchema } from './level-state-schema';

/** Hexa Sort's stats on the device: the level, its state and the score. */
export const sortStatsSchema = z
  .object({ number: z.number(), state: recordStateSchema, score: z.number() })
  .transform(({ number, state, score }) => new SortStats(number, state, score));
