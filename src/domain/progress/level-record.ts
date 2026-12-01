import { LevelNumber } from '../levels/level-number';
import { Score } from '../shared/score';
import { Stars } from '../shared/stars';
import { LevelState } from './level-state';
import { InvalidProgressError } from './progress-errors';

/** Order of the states: a merge keeps the further one. */
const LEVEL_STATE_RANK: Record<LevelState, number> = {
  [LevelState.Locked]: 0,
  [LevelState.Unlocked]: 1,
  [LevelState.Completed]: 2,
};

export interface LevelRecordProps {
  readonly number: LevelNumber;
  readonly state: LevelState;
  readonly bestStars: Stars;
  readonly bestScore: Score;
}

/**
 * Entity inside the progress aggregate, identified by its level number: the best result of a player on
 * one level. Immutable: merge returns a new record.
 */
export class LevelRecord {
  private constructor(
    readonly number: LevelNumber,
    readonly state: LevelState,
    readonly bestStars: Stars,
    readonly bestScore: Score,
  ) {}

  static create(props: LevelRecordProps): LevelRecord {
    if (props.state === LevelState.Locked) {
      throw new InvalidProgressError(
        `Level ${props.number.value} has a record, so it cannot be locked`,
      );
    }
    return new LevelRecord(props.number, props.state, props.bestStars, props.bestScore);
  }

  /** Same rule as the backend: highest stars, highest best score, completed on either side. */
  merge(other: LevelRecord): LevelRecord {
    return new LevelRecord(
      this.number,
      LEVEL_STATE_RANK[other.state] > LEVEL_STATE_RANK[this.state] ? other.state : this.state,
      this.bestStars.max(other.bestStars),
      this.bestScore.max(other.bestScore),
    );
  }
}
