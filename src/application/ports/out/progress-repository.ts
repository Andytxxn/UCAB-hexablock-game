import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

/**
 * Where the device keeps the progress of one kind of game (SQLite), so the game works without network.
 * `TProgress` is that game's progress shape.
 */
export interface IProgressRepository<TProgress> {
  /** Returns the game's empty progress (its progress model's `empty()`) when nothing is stored. */
  load(gameId: GameId): Promise<GameProgress<TProgress>>;
  /** The game id travels inside the progress. */
  save(progress: GameProgress<TProgress>): Promise<void>;
}
