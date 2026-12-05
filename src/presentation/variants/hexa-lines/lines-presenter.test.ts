import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import { Piece } from '@/domain/hex/piece';
import { Color } from '@/domain/variants/hexa-lines/color';
import { LinesState } from '@/domain/variants/hexa-lines/lines-state';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { Tray } from '@/domain/variants/hexa-lines/tray';
import { TrayPiece } from '@/domain/variants/hexa-lines/tray-piece';

import { LinesPresenter } from './lines-presenter';

describe('LinesPresenter', () => {
  it('should_show_empty_slot_when_tray_piece_was_used', () => {
    // Arrange
    const domino = new TrayPiece(Piece.of([HexCoord.of(0, 0), HexCoord.of(1, 0)]), 'orange');
    const state = new LinesState(
      HexBoard.empty<Color>(new HexagonShape(1)),
      1,
      Tray.of([domino, domino, domino]).use(1),
      { seed: 1, draw: 3 },
    );
    const presenter = new LinesPresenter();

    // Act
    const view = presenter.present(state, new LinesStats(2, 0));

    // Assert
    expect(view.pieces).toHaveLength(3);
    expect(view.pieces[0]?.cells).toEqual(domino.shape.cells);
    expect(view.pieces[1]).toBeUndefined();
  });
});
