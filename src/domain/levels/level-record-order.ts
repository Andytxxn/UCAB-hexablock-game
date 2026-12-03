import { LevelRecord } from './level-record';

/**
 * Strategy: whether a new result on a level beats the record kept for it. Another ranking is a new class,
 * not a change to the progress model. An order that can rank an uncompleted result above a completed one
 * lets a completed level go back to unlocked, and relocks the levels after it.
 */
export interface ILevelRecordOrder<TRecord extends LevelRecord> {
  isBetter(candidate: TRecord, current: TRecord): boolean;
}
