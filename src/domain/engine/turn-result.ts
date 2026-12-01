import { GameStatus } from '../shared/game-status';
import { GameEvent } from './game-event';

/** Why a move was not applied. */
export enum RejectionReason {
  /** The match is paused or over. */
  NotPlaying = 'not-playing',
  /** The rules do not allow this move in this state. */
  InvalidMove = 'invalid-move',
}

/** What an accepted move produced. */
export interface AcceptedTurn<TState> {
  readonly newState: TState;
  /** In the order they happened. */
  readonly events: readonly GameEvent[];
  readonly status: GameStatus;
}

/**
 * The answer to a move: accepted, with what it produced, or rejected, with the reason. Callers ask it
 * (`accepted()`) or hand it what to do with an accepted turn (`ifAccepted`) instead of checking its type.
 */
export class TurnResult<TState> {
  private constructor(
    private readonly turn: AcceptedTurn<TState> | null,
    /** Why the move was rejected; null when it was accepted. */
    readonly reason: RejectionReason | null,
  ) {}

  static accept<TState>(
    newState: TState,
    events: readonly GameEvent[],
    status: GameStatus,
  ): TurnResult<TState> {
    return new TurnResult({ newState, events, status }, null);
  }

  /** The state is unchanged. */
  static reject(reason: RejectionReason): TurnResult<never> {
    return new TurnResult<never>(null, reason);
  }

  accepted(): boolean {
    return this.turn !== null;
  }

  /** Runs `apply` with what the move produced; a rejected move runs nothing. */
  ifAccepted(apply: (turn: AcceptedTurn<TState>) => void): void {
    if (this.turn) apply(this.turn);
  }
}
