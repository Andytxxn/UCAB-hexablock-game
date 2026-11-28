import { GameEngine } from './game-engine';
import { GameState } from './game-state';
import { IMove } from './move';
import { Snapshot } from './snapshot';
import { AcceptedTurn, TurnResult } from './turn-result';

/**
 * Command pattern: one move of a match, kept so it can be undone and redone. Redo restores the snapshot
 * taken after the move instead of playing it again, so it does not depend on random draws.
 */
export class MoveCommand<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  private before: Snapshot<TState> | null = null;
  private after: Snapshot<TState> | null = null;

  constructor(
    private readonly move: TMove,
    private readonly engine: GameEngine<TCell, TMove, TState>,
  ) {}

  execute(): TurnResult<TState> {
    const before = this.engine.snapshot();
    const result = this.engine.submitMove(this.move);
    if (result instanceof AcceptedTurn) {
      this.before = before;
      this.after = this.engine.snapshot();
    }
    return result;
  }

  undo(): void {
    if (this.before) this.engine.restore(this.before);
  }

  redo(): void {
    if (this.after) this.engine.restore(this.after);
  }
}
