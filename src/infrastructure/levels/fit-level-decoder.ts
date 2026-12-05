import { z } from 'zod';

import { Difficulty } from '@/domain/levels/difficulty';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';
import { FitLevelBuilder } from '@/domain/variants/hexa-fit/fit-level-builder';

import { ZodLevelDecoder } from './level-decoder';

const cell = z.tuple([z.number().int(), z.number().int()]);

const fitLevelSchema = z.object({
  id: z.string().min(1),
  number: z.number().int(),
  difficulty: z.enum(Difficulty),
  figure: z.array(cell),
  pieces: z.array(z.object({ id: z.string().min(1), cells: z.array(cell) })),
  parMoves: z.number().int(),
  parSeconds: z.number(),
});

/** A Hexa Fit level file: the figure as [q, r] cells, the pieces with their ids, and the par. */
export class FitLevelDecoder extends ZodLevelDecoder<z.infer<typeof fitLevelSchema>, FitLevel> {
  protected readonly schema = fitLevelSchema;

  protected build(data: z.infer<typeof fitLevelSchema>): FitLevel {
    const builder = new FitLevelBuilder()
      .level(data.id, data.number, data.difficulty)
      .figure(data.figure)
      .par(data.parMoves, data.parSeconds);
    for (const { id, cells } of data.pieces) builder.piece(id, cells);
    return builder.build();
  }
}
