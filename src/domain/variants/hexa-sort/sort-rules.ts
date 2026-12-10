import { GameEvent, GameLost, GameWon } from '../../engine/game-event';
import { IGameRules, Turn } from '../../engine/game-rules';
import { IPieceSource, SeededDrawCursor } from '../../pieces/piece-source';
import { ColorStack } from './color-stack';
import { PlaceStackMove } from './place-stack-move';
import { SortState } from './sort-state';
import { StackCleared } from './stack-cleared';
import { StackPlaced } from './stack-placed';
import { TokensTransferred } from './tokens-transferred';
import { TransferCascade } from './transfer-cascade';

/**
 * The rules of Hexa Sort: the offered stack goes on an empty cell (SRT-02), the cascade transfers and clears
 * (SRT-03, SRT-04) and a new stack is drawn. The match is won when `goals` stacks were cleared (SRT-05) and lost
 * when the board is full (SRT-06): with no empty cell there is no move left.
 */
export class SortRules implements IGameRules<ColorStack, PlaceStackMove, SortState> {
  constructor(
    private readonly stacks: IPieceSource<ColorStack, SeededDrawCursor>,
    private readonly cascade: TransferCascade,
    private readonly goals: number,
  ) {}

  playTurn(state: SortState, move: PlaceStackMove): Turn<SortState> | undefined {
    const { board } = state;
    if (!board.contains(move.cell) || !board.isEmpty(move.cell)) return undefined;

    const after = board.copy();
    after.set(move.cell, state.offered);
    const { transferred, cleared } = this.cascade.resolve(after, move.cell);
    // A random source never runs out.
    const { piece, next } = this.stacks.draw(state.cursor)!;
    const newState = new SortState(
      after,
      state.turn + 1,
      piece,
      next,
      state.goalsMet + cleared.length,
    );

    const events: GameEvent[] = [new StackPlaced(move.cell)];
    if (transferred > 0) events.push(new TokensTransferred(transferred));
    events.push(...cleared.map((tokens) => new StackCleared(tokens)));
    if (this.won(newState)) events.push(new GameWon());
    else if (!this.hasEmptyCell(newState)) events.push(new GameLost());
    return { newState, events };
  }

  canContinue(state: SortState): boolean {
    return !this.won(state) && this.hasEmptyCell(state);
  }

  private won(state: SortState): boolean {
    return state.goalsMet >= this.goals;
  }

  private hasEmptyCell(state: SortState): boolean {
    return [...state.board.coords()].some((c) => state.board.isEmpty(c));
  }
}
