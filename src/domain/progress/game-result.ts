import { LevelDefinition } from '../levels/level-definition';
import { FinalScore } from '../shared/final-score';
import { GameId } from '../shared/game-id';
import { GameStatus } from '../shared/game-status';

/** How a finished match ended. What the progress model records. */
export interface GameResult {
  readonly gameId: GameId;
  readonly outcome: GameStatus.Won | GameStatus.Lost;
  readonly finalScore: FinalScore;
  /** Absent in the endless variants (Hexa Lines, Hexa Merge). */
  readonly level?: LevelDefinition;
}
