import { LevelProgress } from './level-progress';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';

/**
 * Strategy: when a level is locked, unlocked or completed, given a player's progress in a level-based game.
 * Another unlock rule is a new class, not a change to the use cases or the screens.
 */
export interface ILevelUnlockPolicy {
  stateOf(progress: LevelProgress<LevelRecord>, level: number): LevelState;
}
