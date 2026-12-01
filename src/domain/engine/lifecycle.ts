import { GameStatus } from '../shared/game-status';
import { RejectedTurn, RejectionReason, TurnResult } from './turn-result';

/**
 * State pattern: what the match does with a move, a pause or a resume depends on where it is in its life.
 * It is the engine's only record of where the match is; `status` is how the rules would describe it, so a
 * paused match is still `playing`. Menus and animations are not domain states (SOLUTION_FIRST_APPROACH 3.4).
 */
export interface ILifecycleState {
  readonly status: GameStatus;
  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState>;
  pause(): ILifecycleState;
  resume(): ILifecycleState;
  /** Where the match is after going back to a state the rules describe with this status (undo, redo). */
  restoreTo(status: GameStatus): ILifecycleState;
}

const notPlaying = new RejectedTurn(RejectionReason.NotPlaying);

class PlayingState implements ILifecycleState {
  readonly status = GameStatus.Playing;

  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState> {
    return play();
  }

  pause(): ILifecycleState {
    return pausedState;
  }

  resume(): ILifecycleState {
    return this;
  }

  restoreTo(status: GameStatus): ILifecycleState {
    return lifecycleFor(status);
  }
}

class PausedState implements ILifecycleState {
  readonly status = GameStatus.Playing;

  submit<TState>(): TurnResult<TState> {
    return notPlaying;
  }

  pause(): ILifecycleState {
    return this;
  }

  resume(): ILifecycleState {
    return playingState;
  }

  /** Going back to a state still in play keeps the pause. */
  restoreTo(status: GameStatus): ILifecycleState {
    return status === GameStatus.Playing ? this : lifecycleFor(status);
  }
}

/** Victory and game over reject everything alike; they only differ in their status. */
class FinishedState implements ILifecycleState {
  constructor(readonly status: GameStatus) {}

  submit<TState>(): TurnResult<TState> {
    return notPlaying;
  }

  pause(): ILifecycleState {
    return this;
  }

  resume(): ILifecycleState {
    return this;
  }

  restoreTo(status: GameStatus): ILifecycleState {
    return lifecycleFor(status);
  }
}

const playingState = new PlayingState();
const pausedState = new PausedState();
const victoryState = new FinishedState(GameStatus.Won);
const gameOverState = new FinishedState(GameStatus.Lost);

/** The lifecycle a match is in when the rules report this status. */
export function lifecycleFor(status: GameStatus): ILifecycleState {
  if (status === GameStatus.Won) return victoryState;
  if (status === GameStatus.Lost) return gameOverState;
  return playingState;
}
