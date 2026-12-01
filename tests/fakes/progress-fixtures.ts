import { GameProgress } from '@/domain/progress/game-progress';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { GameId } from '@/domain/shared/game-id';

/** A level record from plain values, so tests read like the backend JSON. */
export const levelRecord = (
  number: number,
  bestStars: number,
  bestScore: number,
  state: LevelRecord['state'] = LevelState.Unlocked,
): LevelRecord => ({ number, state, bestStars, bestScore });

/** The progress of a level-based game with these records. */
export const levelProgress = (
  gameId: GameId,
  ...levels: LevelRecord[]
): GameProgress<LevelProgress> => ({ gameId, progress: { levels } });

export const noLevels: LevelProgress = { levels: [] };
