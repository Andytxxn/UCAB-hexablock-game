import { GameStatus } from '../shared/game-status';
import { GameEvent, GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { RejectionReason, TurnResult } from './turn-result';

/**
 * State pattern: one moment of a match's life. Each state decides what a move, a pause or a resume does,
 * and which state comes next. `status` is how the rules would describe it, so a paused match is still
 * `playing`. Menus and animations are not domain states (SOLUTION_FIRST_APPROACH 3.4).
 */
interface ILifecycleState {
  readonly status: GameStatus;
  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState>;
  pause(): ILifecycleState;
  resume(): ILifecycleState;
  /** Whether the match may go back to a snapshot (undo, redo): only while it is being played. */
  canRestore(): boolean;
  /** Publishes how the match ended; a match still in play publishes nothing. */
  announce(bus: GameEventBus): void;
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

  announce(): void {}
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

  announce(): void {}
}

/** Victory and game over reject everything alike; they differ in their status and in how they end. */
class FinishedState implements ILifecycleState {
  constructor(
    readonly status: GameStatus,
    private readonly ending: () => GameEvent,
  ) {}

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

  announce(bus: GameEventBus): void {
    bus.publish(this.ending());
  }
}

const playingState = new PlayingState();
const pausedState = new PausedState();

const BY_STATUS: Record<GameStatus, ILifecycleState> = {
  [GameStatus.Playing]: playingState,
  [GameStatus.Won]: new FinishedState(GameStatus.Won, () => new GameWon()),
  [GameStatus.Lost]: new FinishedState(GameStatus.Lost, () => new GameLost()),
};

/** The lifecycle a match is in when the rules report this status. */
function lifecycleFor(status: GameStatus): ILifecycleState {
  return BY_STATUS[status];
}

/**
 * The State pattern's context: the engine's only record of where the match is. Every call moves it to the
 * state its current state says comes next, so the engine never swaps states itself.
 */
export class Lifecycle {
  private current: ILifecycleState;

  constructor(status: GameStatus) {
    this.current = lifecycleFor(status);
  }

  get status(): GameStatus {
    return this.current.status;
  }

  submit<TState>(play: () => TurnResult<TState>): TurnResult<TState> {
    return this.current.submit(play);
  }

  pause(): void {
    this.current = this.current.pause();
  }

  resume(): void {
    this.current = this.current.resume();
  }

  canRestore(): boolean {
    return this.current.canRestore();
  }

  /** Moves to where the rules say the match is, after a move or a restore. */
  follow(status: GameStatus): void {
    this.current = lifecycleFor(status);
  }

  announce(bus: GameEventBus): void {
    this.current.announce(bus);
  }
}
