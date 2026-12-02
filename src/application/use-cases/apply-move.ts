import { IUseCase } from '@/application/ports/in/use-case';
import { IMove } from '@/domain/engine/move';
import { IPlayable } from '@/domain/engine/playable';
import { TurnResult } from '@/domain/engine/turn-result';

export interface ApplyMoveInput<TMove extends IMove, TState, TStats> {
  /** The match being played; an IMatch from StartGameUseCase fits, since it is playable. */
  readonly match: IPlayable<TMove, TState, TStats>;
  readonly move: TMove;
}

/**
 * Plays one move in a match of any variant. It only delegates; it exists so the aspects (logging) can wrap
 * every move of the four games in one place (AOP-05).
 */
export class ApplyMoveUseCase<TMove extends IMove, TState, TStats> implements IUseCase<
  ApplyMoveInput<TMove, TState, TStats>,
  TurnResult
> {
  async execute({ match, move }: ApplyMoveInput<TMove, TState, TStats>): Promise<TurnResult> {
    return match.submitMove(move);
  }
}
