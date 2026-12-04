import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameEventBus } from '../../engine/game-event-bus';
import { HexCoord } from '../../hex/hex-coord';
import { Piece } from '../../hex/piece';
import { HexaLinesFactory } from './hexa-lines-factory';
import { DEFAULT_LINES_CONFIG, LinesConfig } from './lines-config';
import { PlacePieceMove } from './place-piece-move';

const factory = (randomValues: number[], seed = 7, config = DEFAULT_LINES_CONFIG) =>
  new HexaLinesFactory(new FakeRandom(randomValues), { next: () => seed }, config);

const dominoOnly: LinesConfig = {
  ...DEFAULT_LINES_CONFIG,
  shapes: [
    {
      cells: [
        [0, 0],
        [1, 0],
      ],
      color: 'orange',
      weight: 1,
    },
  ],
};

describe('HexaLinesFactory', () => {
  it('should_start_on_an_empty_radius_4_board_with_a_full_tray_when_created', () => {
    // Arrange
    const lines = factory([0], 42);

    // Act
    const { state } = lines.createMatch(new GameEventBus());

    // Assert
    const coords = [...state.board.coords()];
    expect(coords).toHaveLength(61);
    expect(coords.every((c) => state.board.isEmpty(c))).toBe(true);
    expect(state.tray.pieces()).toHaveLength(3);
    expect(state.cursor).toEqual({ seed: 42, draw: 3 });
  });

  it('should_deal_every_orientation_of_a_shape_when_the_draws_spread_over_them', () => {
    // Arrange: the domino faces 3 ways, a third of the chance each
    const lines = factory([0, 0.5, 0.9], 7, dominoOnly);

    // Act
    const { state } = lines.createMatch(new GameEventBus());

    // Assert
    const domino = Piece.of([HexCoord.of(0, 0), HexCoord.of(1, 0)]);
    const dealt = state.tray.pieces().map((p) => p.shape);
    expect(dealt.every((shape, i) => shape.equals(domino.orientations()[i]))).toBe(true);
  });

  it('should_score_the_cells_when_a_piece_is_placed', () => {
    // Arrange: draw 0 always picks the first shape of the catalogue, the single cell
    const match = factory([0]).createMatch(new GameEventBus());

    // Act
    match.submitMove(new PlacePieceMove(0, HexCoord.of(0, 0)));

    // Assert
    expect(match.stats.score).toBe(1);
  });

  it('should_not_undo_when_a_piece_was_placed', () => {
    // Arrange
    const match = factory([0]).createMatch(new GameEventBus());

    // Act
    match.submitMove(new PlacePieceMove(0, HexCoord.of(0, 0)));

    // Assert
    expect(match.canUndo()).toBe(false);
  });

  it('should_offer_only_polyhexes_of_1_to_5_cells_when_using_the_default_catalogue', () => {
    // Act
    const sizes = DEFAULT_LINES_CONFIG.shapes.map((s) => s.cells.length);

    // Assert
    expect(sizes.every((n) => n >= 1 && n <= 5)).toBe(true);
  });
});
