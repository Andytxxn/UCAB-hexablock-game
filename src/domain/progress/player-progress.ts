import { GameId } from '../shared/game-id';
import { LevelRecord } from './level-record';

/** A player's progress in one game. The rules that read and combine it are in `progress-rules.ts`. */
export interface PlayerProgress {
  readonly gameId: GameId;
  readonly highScore: number;
  /** At most one record per level, sorted by level number. */
  readonly levels: readonly LevelRecord[];
}
