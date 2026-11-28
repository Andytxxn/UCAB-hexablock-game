import { GameId } from '@/domain/progress/game-id';
import { PlayerProgress } from '@/domain/progress/player-progress';

/** Where progress is stored. Implemented by the local (SQLite) and the remote (API) repositories. */
export interface IProgressRepository {
  /** Returns `PlayerProgress.empty(gameId)` when nothing is stored for that game. */
  load(gameId: GameId): Promise<PlayerProgress>;
  /** The game id travels inside the aggregate. */
  save(progress: PlayerProgress): Promise<void>;
}
