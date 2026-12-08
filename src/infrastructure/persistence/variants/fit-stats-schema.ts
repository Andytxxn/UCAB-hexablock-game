import { z } from 'zod';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { recordStateSchema } from './level-state-schema';

/** Hexa Fit's stats on the device: all six fields, moves and seconds included (FUN-09). */
export const fitStatsSchema = z
  .object({
    number: z.number(),
    state: recordStateSchema,
    stars: z.number(),
    moves: z.number(),
    seconds: z.number(),
    score: z.number(),
  })
  .transform(
    ({ number, state, stars, moves, seconds, score }) =>
      new FitStats(number, state, stars, moves, seconds, score),
  );
