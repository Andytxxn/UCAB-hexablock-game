import { GameId } from '@/domain/progress/game-id';

export type Difficulty = 'easy' | 'medium' | 'hard';

/**
 * Common part of every level. Variant-specific levels (FitLevel, SortLevel) extend it and enforce
 * their own invariants in their builders, so this has no behaviour of its own.
 */
export interface LevelDefinition {
  readonly id: string;
  readonly gameId: GameId;
  readonly number: number;
  readonly difficulty: Difficulty;
}
