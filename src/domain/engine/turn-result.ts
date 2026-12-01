/** Why a move was not applied. */
export enum RejectionReason {
  /** The match is over. */
  NotPlaying = 'not-playing',
  /** The rules do not allow this move in this state. */
  InvalidMove = 'invalid-move',
}

/** The answer to a move. What it produced is read from the match (state, stats) and the events. */
export interface TurnResult {
  accepted(): boolean;
  rejectedFor(reason: RejectionReason): boolean;
}

export const acceptedTurn: TurnResult = {
  accepted: () => true,
  rejectedFor: () => false,
};

/** The state is unchanged. */
export function rejectedTurn(reason: RejectionReason): TurnResult {
  return {
    accepted: () => false,
    rejectedFor: (asked) => asked === reason,
  };
}
