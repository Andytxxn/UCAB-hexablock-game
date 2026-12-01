import { IMove } from './move';
import { TurnResult } from './turn-result';

/** Playing a match: what the engine does for every variant, with no undo. */
export interface IPlayable<TMove extends IMove, TState, TStats> {
  readonly state: TState;
  /** The stats so far, as the variant's scoring policy keeps them. */
  readonly stats: TStats;
  submitMove(move: TMove): TurnResult;
  finalStats(): TStats;
}
