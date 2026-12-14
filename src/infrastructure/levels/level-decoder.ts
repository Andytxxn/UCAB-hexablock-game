import { z } from 'zod';

import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { LevelDefinition } from '@/domain/levels/level-definition';

/** Turns one level document, whatever format it came in, into a variant's level. */
export interface ILevelDecoder<TLevel extends LevelDefinition> {
  /** The level, or an `InvalidLevelError` naming what is wrong. */
  decode(document: unknown): TLevel;
}

/**
 * Template Method: a decoder checks the document's shape with its zod schema, then hands the data to the
 * variant's Builder, which checks the level's invariants. Each variant gives only its schema and its build.
 */
export abstract class ZodLevelDecoder<
  TData,
  TLevel extends LevelDefinition,
> implements ILevelDecoder<TLevel> {
  protected abstract readonly schema: z.ZodType<TData>;

  protected abstract build(data: TData): TLevel;

  decode(document: unknown): TLevel {
    const parsed = this.schema.safeParse(document);
    if (!parsed.success) {
      const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
      throw new InvalidLevelError(this.idOf(document), problems.join('; '));
    }
    return this.build(parsed.data);
  }

  /** The level's id for the error message, when the document has one. */
  private idOf(document: unknown): string {
    const id = (document as { id?: unknown } | null)?.id;
    return typeof id === 'string' ? id : '(no id)';
  }
}
