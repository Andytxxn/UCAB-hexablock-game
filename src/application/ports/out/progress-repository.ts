import { GameId } from '@/domain/shared/game-id';
import { PlayerProgress } from '@/domain/progress/player-progress';

/** Where the device keeps progress (SQLite), so the game works without network. */
export interface IProgressRepository {
  /** Returns `emptyProgress(gameId)` when nothing is stored for that game. */
  load(gameId: GameId): Promise<PlayerProgress>;
  /** The game id travels inside the progress. */
  save(progress: PlayerProgress): Promise<void>;
}
