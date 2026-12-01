import { LevelProgress } from '@/domain/levels/level-progress';
import { LevelRecord } from '@/domain/levels/level-record';
import { LevelState } from '@/domain/levels/level-state';
import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

/** The stats the fixtures' level records keep, shaped like a level-based variant's result. */
export interface FixtureStats {
  readonly stars: number;
  readonly score: number;
}

/** A level record from plain values, so tests read like the backend JSON. */
export const levelRecord = (
  number: number,
  stars: number,
  score: number,
  state: LevelRecord<FixtureStats>['state'] = LevelState.Unlocked,
): LevelRecord<FixtureStats> => ({ number, state, best: { stars, score } });

/** The progress of a level-based game with these records. */
export const levelProgress = (
  gameId: GameId,
  ...levels: LevelRecord<FixtureStats>[]
): GameProgress<LevelProgress<FixtureStats>> => ({ gameId, progress: { levels } });

export const noLevels: LevelProgress<FixtureStats> = { levels: [] };
