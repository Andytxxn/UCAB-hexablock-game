import { FigureShape } from '@/domain/hex/figure-shape';
import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { Piece } from '@/domain/hex/piece';
import { LevelState } from '@/domain/progress/level-state';
import { FitPiece, PieceId } from '@/domain/variants/hexa-fit/fit-piece';
import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';

import { FitPresenter } from './fit-presenter';

const at = (q: number, r: number) => HexCoord.of(q, r);

describe('FitPresenter', () => {
  it('should_leave_the_slot_of_a_placed_piece_empty_and_sum_up_stars_when_presenting', () => {
    // Arrange
    // Piece a is placed and b is on offer: a's slot stays empty so b keeps slot 1.
    const figure = new FigureShape([at(0, 0), at(1, 0), at(2, 0)]);
    const pieces = [
      new FitPiece('a', Piece.of([at(0, 0), at(1, 0)])),
      new FitPiece('b', Piece.of([at(0, 0)])),
    ];
    const state = new FitState(HexBoard.empty<PieceId>(figure), 0, pieces).place('a', at(0, 0))!;
    const playing = new FitStats(1, LevelState.Unlocked, 0, 1, 0, 0);
    const won = new FitStats(1, LevelState.Completed, 3, 2, 8, 3742);
    const presenter = new FitPresenter();

    // Act
    const view = presenter.present(state, playing);
    const summary = presenter.summarize(won);

    // Assert
    expect(view.pieces).toEqual([undefined, expect.objectContaining({ cells: [at(0, 0)] })]);
    expect(summary).toEqual({ score: 3742, stars: 3 });
  });
});
