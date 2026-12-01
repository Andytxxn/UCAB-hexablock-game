import { GameId } from '../shared/game-id';

/**
 * A player's progress in one game. `TProgress` is the shape the game's progress model keeps: the best
 * match's stats in the endless variants (EndlessProgress), the best stats per level in the level-based
 * ones (LevelProgress, in domain/levels).
 */
export interface GameProgress<TProgress> {
  readonly gameId: GameId;
  readonly progress: TProgress;
}
