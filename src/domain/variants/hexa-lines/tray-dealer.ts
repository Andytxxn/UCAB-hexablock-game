import { IPieceSource, SeededDrawCursor } from '../../engine/piece-source';
import { Tray } from '../../engine/tray';
import { TrayPiece } from './tray-piece';

/** Deals a full tray (LIN-06): `size` independent draws in a row from the piece source (team decision 2026-12-04). */
export class TrayDealer {
  constructor(
    private readonly pieces: IPieceSource<TrayPiece, SeededDrawCursor>,
    private readonly size: number,
  ) {}

  /** The new tray and the cursor after its draws. */
  deal(at: SeededDrawCursor): { tray: Tray<TrayPiece>; next: SeededDrawCursor } {
    const slots: TrayPiece[] = [];
    let next = at;
    for (let i = 0; i < this.size; i++) {
      // A random source never runs out.
      const draw = this.pieces.draw(next)!;
      slots.push(draw.piece);
      next = draw.next;
    }
    return { tray: Tray.of(slots), next };
  }
}
