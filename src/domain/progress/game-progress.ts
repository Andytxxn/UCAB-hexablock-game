import { GameId } from '../shared/game-id';

/**
 * What every kind of progress has: the game it belongs to. Each progress shape extends it (EndlessProgress,
 * LevelProgress), so the repositories and the gateway bound their `TProgress` by it and read the game id
 * from the progress itself.
 */
export interface GameProgress {
  readonly gameId: GameId;
}
