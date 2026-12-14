import { z } from 'zod';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';

/** Hexa Lines' stats on the device: the score and the streak the best match ended with. */
export const linesStatsSchema = z
  .object({ score: z.number(), streak: z.number() })
  .transform(({ score, streak }) => new LinesStats(score, streak));
