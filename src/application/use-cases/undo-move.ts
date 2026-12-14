import { IUseCase } from '@/application/ports/in/use-case';
import { IUndoable } from '@/domain/engine/undo/undoable';

export interface UndoMoveInput {
  /** Only the undo side of the match is needed, so no variant types are. */
  readonly match: IUndoable;
}

/**
 * Takes back the last move of a match of any variant. How far back it can go is the variant's undo limit;
 * with nothing to undo, or a match that is over, the match stays as it is.
 */
export class UndoMoveUseCase implements IUseCase<UndoMoveInput, void> {
  async execute({ match }: UndoMoveInput): Promise<void> {
    match.undo();
  }
}
