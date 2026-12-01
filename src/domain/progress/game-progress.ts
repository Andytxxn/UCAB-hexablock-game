import { GameId } from '../shared/game-id';

/**
 * A player's progress in one game. `TProgress` is the shape the game's progress model keeps: a high score
 * in the endless variants (EndlessProgress), completed levels and stars in the level-based ones
 * (LevelProgress).
 */
export interface GameProgress<TProgress> {
  readonly gameId: GameId;
  readonly progress: TProgress;
}
