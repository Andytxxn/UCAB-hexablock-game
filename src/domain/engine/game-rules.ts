import { GameStatus } from '../shared/game-status';
import { GameState } from './game-state';
import { IMove } from './move';
import { TurnResult } from './turn-result';

/**
 * Strategy: what a variant's game is. Rules keep nothing between calls and never change the state they
 * receive.
 */
export interface IGameRules<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  isValid(state: TState, move: TMove): boolean;
  playTurn(state: TState, move: TMove): TurnResult<TState>;
  status(state: TState): GameStatus;
}
