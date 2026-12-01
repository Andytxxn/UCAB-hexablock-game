import { GameStatus } from '../shared/game-status';
import { GameEvent } from './game-event';

/** Why a move was not applied. */
export enum RejectionReason {
  /** The match is paused or over. */
  NotPlaying = 'not-playing',
  /** The rules do not allow this move in this state. */
  InvalidMove = 'invalid-move',
}

export class AcceptedTurn<TState> {
  constructor(
    readonly newState: TState,
    /** In the order they happened. */
    readonly events: readonly GameEvent[],
    readonly status: GameStatus,
  ) {}
}

/** The state is unchanged. */
export class RejectedTurn {
  constructor(readonly reason: RejectionReason) {}
}

/** Narrow with `instanceof AcceptedTurn`. */
export type TurnResult<TState> = AcceptedTurn<TState> | RejectedTurn;
