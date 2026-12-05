import { GameId } from '../shared/game-id';
import { Difficulty } from './difficulty';
import { InvalidLevelError } from './invalid-level-error';
import { LevelDefinition } from './level-definition';

/**
 * Builder: the common part of every variant's level builder. Each variant adds its own steps and checks its
 * own invariants in `build()`, so a level that breaks one never reaches a factory.
 */
export abstract class LevelBuilder<TLevel extends LevelDefinition> {
  private id = '';
  private number = 0;
  private difficulty = Difficulty.Easy;

  level(id: string, number: number, difficulty: Difficulty): this {
    this.id = id;
    this.number = number;
    this.difficulty = difficulty;
    return this;
  }

  abstract build(): TLevel;

  /** The common part, once checked, for the variant's `build()` to extend. */
  protected definition(gameId: GameId): LevelDefinition {
    if (this.id === '') this.reject('it has no id');
    if (!Number.isInteger(this.number) || this.number < 1)
      this.reject('its number must be 1 or more');
    return { id: this.id, gameId, number: this.number, difficulty: this.difficulty };
  }

  protected reject(reason: string): never {
    throw new InvalidLevelError(this.id, reason);
  }
}
