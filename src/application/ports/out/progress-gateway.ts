import { GameProgress } from '@/domain/progress/game-progress';

/**
 * The backend's progress endpoint (`PUT /games/{gameId}/progress`). The backend owns the sync conflict rule:
 * it merges what the device sends with what it has and returns the result.
 */
export interface IProgressGateway<TProgress> {
  /** Sends the device's progress; resolves to the merged progress. The game id travels inside it. */
  sync(progress: GameProgress<TProgress>): Promise<GameProgress<TProgress>>;
}
