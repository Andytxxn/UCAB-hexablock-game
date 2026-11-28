import { GameStatus } from '../shared/game-status';
import { RejectedTurn, RejectionReason, TurnResult } from './turn-result';

/**
 * State pattern: what the match does with a move, a pause or a resume depends on where it is in its life.
 * Menus and animations are not domain states (see SOLUTION_FIRST_APPROACH 3.4).
 */
export interface ILifecycleState {
  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState>;
  pause(): ILifecycleState;
  resume(): ILifecycleState;
}

const notPlaying = new RejectedTurn(RejectionReason.notPlaying);

class PlayingState implements ILifecycleState {
  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState> {
    return play();
  }

  pause(): ILifecycleState {
    return pausedState;
  }

  resume(): ILifecycleState {
    return this;
  }
}

class PausedState implements ILifecycleState {
  submit<TState>(): TurnResult<TState> {
    return notPlaying;
  }

  pause(): ILifecycleState {
    return this;
  }

  resume(): ILifecycleState {
    return playingState;
  }
}

/** Victory and game over behave the same: the status tells them apart. */
class FinishedState implements ILifecycleState {
  submit<TState>(): TurnResult<TState> {
    return notPlaying;
  }

  pause(): ILifecycleState {
    return this;
  }

  resume(): ILifecycleState {
    return this;
  }
}

const playingState = new PlayingState();
const pausedState = new PausedState();
const finishedState = new FinishedState();

export function lifecycleFor(status: GameStatus): ILifecycleState {
  return status.isOver() ? finishedState : playingState;
}
