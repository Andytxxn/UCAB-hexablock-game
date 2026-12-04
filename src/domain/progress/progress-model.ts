import { GameId } from '../shared/game-id';
import { GameProgress } from './game-progress';

/**
 * Strategy: how a variant turns the final stats of a match into progress (a high score, completed levels,
 * stars). `TProgress` is the shape of that progress. Returns new progress; the given one is not changed.
 */
export interface IProgressModel<TProgress extends GameProgress, TStats> {
  /** Progress in the game of a player who has never played it. */
  empty(gameId: GameId): TProgress;
  record(progress: TProgress, stats: TStats): TProgress;
}
