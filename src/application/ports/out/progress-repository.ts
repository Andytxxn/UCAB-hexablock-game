import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

/**
 * Where the device keeps the progress of one kind of game (SQLite), so the game works without network.
 * `TProgress` is that game's progress shape.
 */
export interface IProgressRepository<TProgress extends GameProgress> {
  /** Returns the game's empty progress (its progress model's `empty(gameId)`) when nothing is stored. */
  load(gameId: GameId): Promise<TProgress>;
  /** The game id travels inside the progress. */
  readonly save: (progress: TProgress) => Promise<void>;
}
