import { GameId } from '../shared/game-id';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { PlayerProgress } from './player-progress';
import { ProgressMismatchError } from './progress-errors';

/** Order of the states: a level never goes back once unlocked or completed. */
const LEVEL_STATE_RANK: Record<LevelState, number> = {
  [LevelState.Locked]: 0,
  [LevelState.Unlocked]: 1,
  [LevelState.Completed]: 2,
};

/** Progress of a player who has never played the game. */
export function emptyProgress(gameId: GameId): PlayerProgress {
  return { gameId, highScore: 0, levels: [] };
}

/**
 * The sync conflict rule; it must stay identical to the backend's. Every field takes the maximum (a level's
 * state only moves forward) and a level present on one side only is kept. Because each field is a max, the
 * merge is commutative and idempotent, and the empty progress is its identity.
 */
export function mergeProgress(a: PlayerProgress, b: PlayerProgress): PlayerProgress {
  if (a.gameId !== b.gameId) {
    throw new ProgressMismatchError(a.gameId, b.gameId);
  }
  const byLevel = new Map<number, LevelRecord>();
  for (const record of [...a.levels, ...b.levels]) {
    const existing = byLevel.get(record.number);
    byLevel.set(record.number, existing ? mergeRecords(existing, record) : record);
  }
  return {
    gameId: a.gameId,
    highScore: Math.max(a.highScore, b.highScore),
    levels: [...byLevel.values()].sort((x, y) => x.number - y.number),
  };
}

/**
 * Levels unlock in order: a played level keeps its own state, the first level is always open, and any
 * other opens once the one before it is completed.
 */
export function levelState(progress: PlayerProgress, level: number): LevelState {
  const recordOf = (n: number) => progress.levels.find((record) => record.number === n);
  const record = recordOf(level);
  if (record) {
    return record.state;
  }
  if (level === 1 || recordOf(level - 1)?.state === LevelState.Completed) {
    return LevelState.Unlocked;
  }
  return LevelState.Locked;
}

function mergeRecords(a: LevelRecord, b: LevelRecord): LevelRecord {
  return {
    number: a.number,
    state: LEVEL_STATE_RANK[b.state] > LEVEL_STATE_RANK[a.state] ? b.state : a.state,
    bestStars: Math.max(a.bestStars, b.bestStars),
    bestScore: Math.max(a.bestScore, b.bestScore),
  };
}
