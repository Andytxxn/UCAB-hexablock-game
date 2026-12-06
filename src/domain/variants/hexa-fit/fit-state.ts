import { GameState } from '../../engine/game-state';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { FitPiece, PieceId } from './fit-piece';

/**
 * The state of Hexa Fit: the level's figure as the board, each cell holding the id of the piece on it, and
 * every piece of the level as the player has turned it. The board alone says which pieces are placed: the
 * others are on offer (team decision 2026-12-05), so there is no tray to keep in step with it. Each change
 * returns a new state one turn later, or `undefined` when the rules do not allow it.
 */
export class FitState extends GameState<PieceId> {
  constructor(
    board: HexBoard<PieceId>,
    turn: number,
    readonly pieces: readonly FitPiece[],
  ) {
    super(board, turn);
  }

  /** The pieces not on the board, in the level's order. */
  offered(): FitPiece[] {
    return this.pieces.filter((p) => !this.isPlaced(p.id));
  }

  /** Every cell of the figure is covered (FIT-04). */
  get isCovered(): boolean {
    return [...this.board.coords()].every((c) => !this.board.isEmpty(c));
  }

  /** Puts an offered piece with its anchor on `origin`, inside the figure and over no other (FIT-02). */
  place(id: PieceId, origin: HexCoord): FitState | undefined {
    const piece = this.offered().find((p) => p.id === id);
    const cells = piece?.placedAt(origin);
    if (!cells?.every((c) => this.board.contains(c) && this.board.isEmpty(c))) return undefined;
    const board = this.board.copy();
    for (const c of cells) board.set(c, id);
    return new FitState(board, this.turn + 1, this.pieces);
  }

  /** Takes a placed piece off the board, back on offer (FIT-05). */
  remove(id: PieceId): FitState | undefined {
    if (!this.isPlaced(id)) return undefined;
    const board = this.board.copy();
    for (const c of this.board.coords()) if (this.board.get(c) === id) board.set(c, undefined);
    return new FitState(board, this.turn + 1, this.pieces);
  }

  /** Turns an offered piece 60° (FIT-03); a placed one is removed first. */
  rotate(id: PieceId): FitState | undefined {
    if (!this.offered().some((p) => p.id === id)) return undefined;
    const pieces = this.pieces.map((p) => (p.id === id ? p.rotated() : p));
    return new FitState(this.board.copy(), this.turn + 1, pieces);
  }

  copy(): FitState {
    return new FitState(this.board.copy(), this.turn, this.pieces);
  }

  private isPlaced(id: PieceId): boolean {
    return [...this.board.coords()].some((c) => this.board.get(c) === id);
  }
}
