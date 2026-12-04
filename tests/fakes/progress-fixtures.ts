import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { IComparable } from '@/domain/progress/comparable';
import { GameId } from '@/domain/shared/game-id';

/** The stats of a level-based variant: a level record that ranks by stars, then by score. */
export class FixtureStats implements LevelRecord, IComparable<FixtureStats> {
  constructor(
    readonly number: number,
    readonly state: LevelRecord['state'],
    readonly stars: number,
    readonly score: number,
  ) {}

  isBetterThan(other: FixtureStats): boolean {
    return this.stars > other.stars || (this.stars === other.stars && this.score > other.score);
  }
}

/** A level record from plain values, so tests read like the backend JSON. */
export const levelRecord = (
  number: number,
  stars: number,
  score: number,
  state: LevelRecord['state'] = LevelState.Unlocked,
): FixtureStats => new FixtureStats(number, state, stars, score);

/** The progress of a level-based game with these records. */
export const levelProgress = (
  gameId: GameId,
  ...levels: FixtureStats[]
): LevelProgress<FixtureStats> => ({ gameId, levels });

/** The progress of a player who has never played the game, like a progress model's `empty`. */
export const noLevels = (gameId: GameId): LevelProgress<FixtureStats> => levelProgress(gameId);
