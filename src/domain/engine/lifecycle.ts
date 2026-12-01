import { GameStatus } from '../shared/game-status';
import { RejectionReason, TurnResult } from './turn-result';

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
  /** Whether the match may go back to a snapshot (undo, redo): only while it is being played. */
  canRestore(): boolean;
}

const notPlaying = TurnResult.reject(RejectionReason.NotPlaying);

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

  canRestore(): boolean {
    return true;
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

  canRestore(): boolean {
    return false;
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

  canRestore(): boolean {
    return false;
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
