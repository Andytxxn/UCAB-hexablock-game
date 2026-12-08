import { z } from 'zod';
import { GameProgress } from '@/domain/progress/game-progress';
import { CorruptProgressError } from './corrupt-progress-error';
import { IProgressSerializer } from './progress-serializer';

/**
 * Progress as JSON. Every field of the stats is written (they are plain values), and the schema reads them back
 * into the variant's stats class, so nothing a match measured is lost on the device.
 */
export class JsonProgressSerializer<
  TProgress extends GameProgress,
> implements IProgressSerializer<TProgress> {
  constructor(private readonly schema: z.ZodType<TProgress>) {}

  serialize(progress: TProgress): string {
    return JSON.stringify(progress);
  }

  deserialize(text: string): TProgress {
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch (error) {
      throw new CorruptProgressError(error instanceof Error ? error.message : String(error));
    }
    const parsed = this.schema.safeParse(json);
    if (!parsed.success) {
      throw new CorruptProgressError(z.prettifyError(parsed.error));
    }
    return parsed.data;
  }
}
