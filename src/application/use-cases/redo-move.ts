import { IUseCase } from '@/application/ports/in/use-case';
import { IUndoable } from '@/domain/engine/undo/undoable';

export interface RedoMoveInput {
  /** Only the undo side of the match is needed, so no variant types are. */
  readonly match: IUndoable;
}

/**
 * Plays again the last undone move of a match of any variant. It restores the state saved after that move,
 * so a random draw is not repeated; with nothing to redo the match stays as it is.
 */
export class RedoMoveUseCase implements IUseCase<RedoMoveInput, void> {
  async execute({ match }: RedoMoveInput): Promise<void> {
    match.redo();
  }
}
