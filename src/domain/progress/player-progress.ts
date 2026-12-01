import { LevelNumber } from '../levels/level-number';
import { GameId } from '../shared/game-id';
import { Score } from '../shared/score';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { InvalidProgressError, ProgressMismatchError } from './progress-errors';

export interface PlayerProgressProps {
  readonly gameId: GameId;
  readonly highScore: Score;
  readonly records: readonly LevelRecord[];
}

/**
 * Aggregate root: a player's progress in one game. Immutable.
 *
 * `merge` is the sync conflict rule and must stay identical to the backend's: every field takes the
 * maximum (a level's state only moves forward), and a level present on one side only is kept. Because
 * each field is a max, the merge is commutative and idempotent, and the empty progress is its identity.
 */
export class PlayerProgress {
  private constructor(
    readonly gameId: GameId,
    readonly highScore: Score,
    /** One record per level, sorted by level number. */
    readonly records: readonly LevelRecord[],
  ) {}

  static create(props: PlayerProgressProps): PlayerProgress {
    const sorted = [...props.records].sort((a, b) => a.number.value - b.number.value);
    const duplicate = sorted.find(
      (record, i) => i > 0 && sorted[i - 1]?.number.equals(record.number),
    );
    if (duplicate) {
      throw new InvalidProgressError(`More than one record for level ${duplicate.number.value}`);
    }
    return new PlayerProgress(props.gameId, props.highScore, sorted);
  }

  static empty(gameId: GameId): PlayerProgress {
    return PlayerProgress.create({ gameId, highScore: Score.of(0), records: [] });
  }

  /** Record of one level, or null when the player has never played it. */
  recordFor(level: LevelNumber): LevelRecord | null {
    return this.records.find((record) => record.number.equals(level)) ?? null;
  }

  /**
   * Levels unlock in order: a played level keeps its own state, the first level is always open, and
   * any other opens once the one before it is completed.
   */
  stateOf(level: LevelNumber): LevelState {
    const record = this.recordFor(level);
    if (record) {
      return record.state;
    }
    if (level.isFirst() || this.recordFor(level.previous())?.state === LevelState.Completed) {
      return LevelState.Unlocked;
    }
    return LevelState.Locked;
  }

  merge(other: PlayerProgress): PlayerProgress {
    if (!other.gameId.equals(this.gameId)) {
      throw new ProgressMismatchError(this.gameId.value, other.gameId.value);
    }
    // Keyed by the number's value: maps compare objects by reference.
    const byLevel = new Map<number, LevelRecord>();
    for (const record of [...this.records, ...other.records]) {
      const existing = byLevel.get(record.number.value);
      byLevel.set(record.number.value, existing ? existing.merge(record) : record);
    }
    return PlayerProgress.create({
      gameId: this.gameId,
      highScore: this.highScore.max(other.highScore),
      records: [...byLevel.values()],
    });
  }
}
