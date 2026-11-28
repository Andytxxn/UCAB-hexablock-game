import { GameResult } from './game-result';
import { PlayerProgress } from './player-progress';

/**
 * Strategy: how a variant turns a finished match into progress (a high score, completed levels, stars).
 * Returns the new progress; the given one is not changed.
 */
export interface IProgressModel {
  record(progress: PlayerProgress, result: GameResult): PlayerProgress;
}
