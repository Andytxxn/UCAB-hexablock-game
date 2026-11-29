import { UndoLimit } from '../shared/undo-limit';
import { MoveCommand } from './move-command';
import { AcceptedTurn, TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/**
 * Internal to GameEngine: the moves of a match that can still be undone or redone, bounded by the
 * variant's undo limit (unlimited in Hexa Fit, one in Hexa Merge, none in Lines and Sort). Rejected moves
 * are not recorded.
 */
export class CommandHistory<TMove, TState> implements IUndoable {
  private done: readonly MoveCommand<TMove, TState>[] = [];
  private undone: MoveCommand<TMove, TState>[] = [];

  constructor(private readonly limit: UndoLimit) {}

  run(command: MoveCommand<TMove, TState>): TurnResult<TState> {
    const result = command.execute();
    if (result instanceof AcceptedTurn) {
      this.done = this.limit.keepLatest([...this.done, command]);
      this.undone = [];
    }
    return result;
  }

  undo(): void {
    const last = this.done.at(-1);
    if (!last) return;
    last.undo();
    this.done = this.done.slice(0, -1);
    this.undone.push(last);
  }

  redo(): void {
    const next = this.undone.pop();
    if (!next) return;
    next.redo();
    this.done = [...this.done, next];
  }

  canUndo(): boolean {
    return this.done.length > 0;
  }

  canRedo(): boolean {
    return this.undone.length > 0;
  }
}
