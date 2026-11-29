import { GameStatus } from '../shared/game-status';
import { GameEvent } from './game-event';

/** Why a move was not applied. Closed set: compare by identity. */
export class RejectionReason {
  private constructor(readonly value: 'not-playing' | 'invalid-move') {}

  /** The match is paused or over. */
  static readonly notPlaying = new RejectionReason('not-playing');
  /** The rules do not allow this move in this state. */
  static readonly invalidMove = new RejectionReason('invalid-move');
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
