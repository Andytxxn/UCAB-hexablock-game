import { GameEvent } from '../../engine/game-event';
import { IMove } from '../../engine/move';
import { FitState } from './fit-state';

/**
 * A move of Hexa Fit: place, remove or rotate a piece (§1.5). Each kind plays itself on the state, so the rules
 * never ask which kind they got.
 */
export interface IFitMove extends IMove {
  /** The state after the move, or `undefined` when it is not allowed there. */
  playOn(state: FitState): FitState | undefined;

  /** The event that announces the move once it is played. */
  event(): GameEvent;
}
