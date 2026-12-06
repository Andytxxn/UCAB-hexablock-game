import { z } from 'zod';

import { Difficulty } from '@/domain/levels/difficulty';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { SortLevelBuilder } from '@/domain/variants/hexa-sort/sort-level-builder';

import { ZodLevelDecoder } from './level-decoder';

const sortLevelSchema = z.object({
  id: z.string().min(1),
  number: z.number().int(),
  difficulty: z.enum(Difficulty),
  goals: z.number().int(),
  colors: z.array(z.string().min(1)),
});

/** A Hexa Sort level file: the goals to win and the colours of its stacks. */
export class SortLevelDecoder extends ZodLevelDecoder<z.infer<typeof sortLevelSchema>, SortLevel> {
  protected readonly schema = sortLevelSchema;

  protected build(data: z.infer<typeof sortLevelSchema>): SortLevel {
    return new SortLevelBuilder()
      .level(data.id, data.number, data.difficulty)
      .goals(data.goals)
      .colors(data.colors)
      .build();
  }
}
