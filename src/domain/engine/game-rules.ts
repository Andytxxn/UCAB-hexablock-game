import { GameEvent } from './game-event';
import { GameState } from './game-state';
import { IMove } from './move';

/** What a valid move produced. */
export interface Turn<TState> {
  readonly newState: TState;
  /** In the order they happened. The move that ends the match includes GameWon or GameLost. */
  readonly events: readonly GameEvent[];
}

/**
 * Strategy: what a variant's game is. Rules keep nothing between calls and never change the state they
 * receive. The engine asks `canContinue` and `isValid` before `playTurn`, so `playTurn` only gets valid
 * moves of a match that is still going.
 */
export interface IGameRules<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  isValid(state: TState, move: TMove): boolean;
  playTurn(state: TState, move: TMove): Turn<TState>;
  /** False once the match is over, won or lost; the rules announce which with an event. */
  canContinue(state: TState): boolean;
}
