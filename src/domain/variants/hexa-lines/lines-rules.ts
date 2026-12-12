import { GameEvent, GameLost } from '../../engine/game-event';
import { IGameRules, Turn } from '../../engine/game-rules';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexDirection } from '../../hex/hex-direction';
import { Color } from './color';
import { LinesCleared } from './lines-cleared';
import { LinesState } from './lines-state';
import { PiecePlaced } from './piece-placed';
import { PlacePieceMove } from './place-piece-move';
import { TrayDealer } from './tray-dealer';
import { TrayPiece } from './tray-piece';

/**
 * The rules of Hexa Lines: a tray piece goes where all its cells are free (LIN-03), every line it completes on
 * the 3 axes is cleared (LIN-04, LIN-05), a used-up tray is dealt again (LIN-06) and the match is lost when no
 * piece on offer fits (LIN-07). It is endless: there is no victory.
 */
export class LinesRules implements IGameRules<Color, PlacePieceMove, LinesState> {
  constructor(private readonly dealer: TrayDealer) {}

  playTurn(state: LinesState, move: PlacePieceMove): Turn<LinesState> | undefined {
    const piece = state.tray.piece(move.slot);
    if (!piece || !this.fits(state.board, piece, move.origin)) return undefined;

    const board = state.board.copy();
    const cells = piece.placedAt(move.origin);
    for (const c of cells) board.set(c, piece.color);
    const cleared = this.clearFullLines(board);

    let tray = state.tray.use(move.slot);
    let cursor = state.cursor;
    if (tray.isUsedUp) ({ tray, next: cursor } = this.dealer.deal(cursor));

    const newState = new LinesState(board, state.turn + 1, tray, cursor);
    const events: GameEvent[] = [new PiecePlaced(cells, piece.color)];
    if (cleared.lines > 0) events.push(cleared);
    if (!this.canContinue(newState)) events.push(new GameLost());
    return { newState, events };
  }

  canContinue(state: LinesState): boolean {
    return state.tray
      .pieces()
      .some((p) => [...state.board.coords()].some((c) => this.fits(state.board, p, c)));
  }

  private fits(board: HexBoard<Color>, piece: TrayPiece, origin: HexCoord): boolean {
    return piece.placedAt(origin).every((c) => board.contains(c) && board.isEmpty(c));
  }

  /** Empties every full line of the 3 axes on `board` (a copy the caller owns) and tells which they were. */
  private clearFullLines(board: HexBoard<Color>): LinesCleared {
    // Find them all before emptying any: a cell where two full lines cross belongs to both.
    const full = HexDirection.AXES.flatMap((axis) => board.linesAlong(axis)).filter((line) =>
      line.every((c) => !board.isEmpty(c)),
    );
    const cells = [...new Map(full.flat().map((c) => [c.key, c])).values()];
    for (const c of cells) board.set(c, undefined);
    return new LinesCleared(full.length, cells);
  }
}
