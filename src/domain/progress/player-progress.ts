import { GameId } from './game-id';
import { LevelRecord } from './level-record';
import { ProgressMismatchError } from './progress-errors';

export interface PlayerProgressProps {
  readonly gameId: GameId;
  readonly highScore: number;
  readonly records: readonly LevelRecord[];
}

/**
 * Aggregate root: a player's progress in one game. Immutable.
 *
 * `merge` is the sync conflict rule and must stay identical to the backend's: every field takes the
 * maximum (completed is an OR), and a level present on one side only is kept. Because each field is a
 * max/OR, the merge is commutative and idempotent, and the empty progress is its identity.
 */
export class PlayerProgress {
  private constructor(
    readonly gameId: GameId,
    readonly highScore: number,
    /** One record per level, sorted by level number. */
    readonly records: readonly LevelRecord[],
  ) {}

  static create(props: PlayerProgressProps): PlayerProgress {
    const sorted = [...props.records].sort((a, b) => a.number - b.number);
    return new PlayerProgress(props.gameId, props.highScore, sorted);
  }

  static empty(gameId: GameId): PlayerProgress {
    return PlayerProgress.create({ gameId, highScore: 0, records: [] });
  }

  merge(other: PlayerProgress): PlayerProgress {
    if (other.gameId !== this.gameId) {
      throw new ProgressMismatchError(this.gameId, other.gameId);
    }
    const byLevel = new Map<number, LevelRecord>();
    for (const record of [...this.records, ...other.records]) {
      const existing = byLevel.get(record.number);
      byLevel.set(record.number, existing ? existing.merge(record) : record);
    }
    return PlayerProgress.create({
      gameId: this.gameId,
      highScore: Math.max(this.highScore, other.highScore),
      records: [...byLevel.values()],
    });
  }
}
