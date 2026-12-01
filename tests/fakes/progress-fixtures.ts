import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { PlayerProgress } from '@/domain/progress/player-progress';
import { GameId } from '@/domain/shared/game-id';

/** A level record from plain values, so tests read like the backend JSON. */
export const levelRecord = (
  number: number,
  bestStars: number,
  bestScore: number,
  state: LevelRecord['state'] = LevelState.Unlocked,
): LevelRecord => ({ number, state, bestStars, bestScore });

export const playerProgress = (
  gameId: GameId,
  highScore: number,
  ...levels: LevelRecord[]
): PlayerProgress => ({ gameId, highScore, levels });
