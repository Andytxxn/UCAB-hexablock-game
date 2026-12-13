import { Tray } from '@/domain/variants/hexa-lines/tray';
import { HexCoord } from '@/domain/hex/hex-coord';
import { Piece } from '@/domain/hex/piece';
import { TrayPiece } from '@/domain/variants/hexa-lines/tray-piece';

/** What a tray slot holds: a piece (a bar runs east from its anchor), or a single cell already used. */
export type TrayOffer = 'single' | 'bar of 2' | 'bar of 3' | 'bar of 4' | 'bar of 5' | 'used';

const CELLS: Record<TrayOffer, number> = {
  single: 1,
  'bar of 2': 2,
  'bar of 3': 3,
  'bar of 4': 4,
  'bar of 5': 5,
  used: 1,
};

/** Object Mother: Hexa Lines trays. Its single cell is the one the default catalogue deals first. */
export class LinesTrayMother {
  static ofThreeSingles(): Tray<TrayPiece> {
    return LinesTrayMother.offering(['single', 'single', 'single']);
  }

  static offering(offers: readonly TrayOffer[]): Tray<TrayPiece> {
    const pieces = offers.map((offer) => {
      const cells = Array.from({ length: CELLS[offer] }, (_, q) => HexCoord.of(q, 0));
      return new TrayPiece(Piece.of(cells), 'color1');
    });
    return offers.reduce(
      (tray, offer, slot) => (offer === 'used' ? tray.use(slot) : tray),
      Tray.of(pieces),
    );
  }
}
