import { GameId } from '../shared/game-id';
import { Difficulty } from './difficulty';
import { LevelId } from './level-id';
import { LevelNumber } from './level-number';

export interface LevelDefinitionProps {
  readonly id: LevelId;
  readonly gameId: GameId;
  readonly number: LevelNumber;
  readonly difficulty: Difficulty;
}

/**
 * Entity, identified by its `LevelId`: the common part of every level. Variant-specific levels
 * (FitLevel, SortLevel) extend it and enforce their own invariants in their builders, so it cannot be
 * created on its own.
 */
export abstract class LevelDefinition {
  readonly id: LevelId;
  readonly gameId: GameId;
  readonly number: LevelNumber;
  readonly difficulty: Difficulty;

  protected constructor(props: LevelDefinitionProps) {
    this.id = props.id;
    this.gameId = props.gameId;
    this.number = props.number;
    this.difficulty = props.difficulty;
  }
}
