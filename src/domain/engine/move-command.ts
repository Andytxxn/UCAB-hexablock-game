import { Snapshot } from './snapshot';
import { AcceptedTurn, TurnResult } from './turn-result';

/**
 * What a move command needs from its match. Only GameEngine provides one, privately, so a snapshot can
 * only be restored through the engine's undo and redo.
 */
export interface CommandTarget<TMove, TState> {
  play(move: TMove): TurnResult<TState>;
  snapshot(): Snapshot<TState>;
  restore(snapshot: Snapshot<TState>): void;
}

/**
 * Command pattern: one move of a match, kept so it can be undone and redone. Redo restores the snapshot
 * taken after the move instead of playing it again, so it does not depend on random draws.
 */
export class MoveCommand<TMove, TState> {
  private before: Snapshot<TState> | null = null;
  private after: Snapshot<TState> | null = null;

  constructor(
    private readonly move: TMove,
    private readonly target: CommandTarget<TMove, TState>,
  ) {}

  execute(): TurnResult<TState> {
    const before = this.target.snapshot();
    const result = this.target.play(this.move);
    if (result instanceof AcceptedTurn) {
      this.before = before;
      this.after = this.target.snapshot();
    }
    return result;
  }

  undo(): void {
    if (this.before) this.target.restore(this.before);
  }

  redo(): void {
    if (this.after) this.target.restore(this.after);
  }
}
