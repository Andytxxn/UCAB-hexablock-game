import { GameId } from '../shared/game-id';
import { Difficulty } from './difficulty';

/**
 * The common part of every level, as written in the level configuration files. Variant-specific levels
 * (FitLevel, SortLevel) extend it; their builders validate the files.
 */
export interface LevelDefinition {
  readonly id: string;
  readonly gameId: GameId;
  /** Position in its game, from 1. Levels unlock in this order. */
  readonly number: number;
  readonly difficulty: Difficulty;
}
