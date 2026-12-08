import { FigureShape } from '@/domain/hex/figure-shape';
import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { Piece } from '@/domain/hex/piece';
import { FitPiece, PieceId } from '@/domain/variants/hexa-fit/fit-piece';
import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { RemoveFitPieceMove } from '@/domain/variants/hexa-fit/remove-fit-piece-move';
import { RotateFitPieceMove } from '@/domain/variants/hexa-fit/rotate-fit-piece-move';
import { DropPiece, TapCell, TapSlot } from '@/presentation/viewmodel/gesture';

import { FitGestureMapper } from './fit-gesture-mapper';

const at = (q: number, r: number) => HexCoord.of(q, r);

describe('FitGestureMapper', () => {
  it('should_map_drop_and_taps_to_their_moves_and_an_empty_cell_to_none_when_reading_fit_gestures', () => {
    // Arrange
    // A row of 4 cells; pieces a (2 cells), b and c (1 cell each); a is placed on (0, 0) and (1, 0), so the
    // pieces on offer are b and c, and slot 1 is b, not c: the slot is the piece's place in the level.
    const figure = new FigureShape([at(0, 0), at(1, 0), at(2, 0), at(3, 0)]);
    const pieces = [
      new FitPiece('a', Piece.of([at(0, 0), at(1, 0)])),
      new FitPiece('b', Piece.of([at(0, 0)])),
      new FitPiece('c', Piece.of([at(0, 0)])),
    ];
    const state = new FitState(HexBoard.empty<PieceId>(figure), 0, pieces).place('a', at(0, 0))!;
    const mapper = new FitGestureMapper();

    // Act
    const moves = [
      new DropPiece(1, at(2, 0)),
      new TapSlot(1),
      new TapCell(at(1, 0)),
      new TapCell(at(3, 0)),
    ].map((gesture) => mapper.toMove(gesture, state));

    // Assert
    expect(moves).toEqual([
      new PlaceFitPieceMove('b', at(2, 0)),
      new RotateFitPieceMove('b'),
      new RemoveFitPieceMove('a'),
      undefined,
    ]);
  });
});
