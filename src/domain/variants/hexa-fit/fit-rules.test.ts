import { GameWon } from '../../engine/game-event';
import { FigureShape } from '../../hex/figure-shape';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { Piece } from '../../hex/piece';
import { FitPiece, PieceId } from './fit-piece';
import { FitPiecePlaced } from './fit-piece-placed';
import { FitPieceRemoved } from './fit-piece-removed';
import { FitPieceRotated } from './fit-piece-rotated';
import { FitRules } from './fit-rules';
import { FitState } from './fit-state';
import { PlaceFitPieceMove } from './place-fit-piece-move';
import { RemoveFitPieceMove } from './remove-fit-piece-move';
import { RotateFitPieceMove } from './rotate-fit-piece-move';

const at = (q: number, r: number) => HexCoord.of(q, r);
const domino = Piece.of([at(0, 0), at(1, 0)]);

/** A rhombus of 4 cells and two dominoes that cover it, both on offer. */
const start = () =>
  new FitState(
    HexBoard.empty<PieceId>(new FigureShape([at(0, 0), at(1, 0), at(0, 1), at(1, 1)])),
    0,
    [new FitPiece('a', domino), new FitPiece('b', domino)],
  );

const rules = new FitRules();
const play = (state: FitState, ...moves: Parameters<FitRules['playTurn']>[1][]) =>
  moves.reduce((s, m) => rules.playTurn(s, m)!.newState, state);

describe('FitRules', () => {
  it('should_cover_the_cells_with_the_piece_id_when_it_fits', () => {
    // Act
    const { newState } = rules.playTurn(start(), new PlaceFitPieceMove('a', at(0, 0)))!;

    // Assert
    expect(newState.board.get(at(0, 0))).toBe('a');
    expect(newState.board.get(at(1, 0))).toBe('a');
    expect(newState.offered().map((p) => p.id)).toEqual(['b']);
    expect(newState.turn).toBe(1);
  });

  it.each([
    { name: 'sticks_out_of_the_figure', move: new PlaceFitPieceMove('a', at(1, 0)) },
    { name: 'is_not_in_the_level', move: new PlaceFitPieceMove('z', at(0, 0)) },
  ])('should_reject_placing_when_the_piece_$name', ({ move }) => {
    // Act
    const turn = rules.playTurn(start(), move);

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_reject_placing_when_the_piece_overlaps_another', () => {
    // Arrange
    const state = play(start(), new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    const turn = rules.playTurn(state, new PlaceFitPieceMove('b', at(1, 0)));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_reject_placing_when_the_piece_is_already_on_the_board', () => {
    // Arrange
    const state = play(start(), new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    const turn = rules.playTurn(state, new PlaceFitPieceMove('a', at(0, 1)));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_free_its_cells_and_offer_it_again_when_a_placed_piece_is_removed', () => {
    // Arrange
    const state = play(start(), new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    const { newState } = rules.playTurn(state, new RemoveFitPieceMove('a'))!;

    // Assert
    expect(newState.board.isEmpty(at(0, 0))).toBe(true);
    expect(newState.offered().map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('should_reject_removing_when_the_piece_is_not_on_the_board', () => {
    // Act
    const turn = rules.playTurn(start(), new RemoveFitPieceMove('a'));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_turn_an_offered_piece_60_degrees_when_it_is_rotated', () => {
    // Act
    const { newState } = rules.playTurn(start(), new RotateFitPieceMove('a'))!;

    // Assert
    expect(newState.offered()[0].shape.equals(domino.rotate60())).toBe(true);
  });

  it('should_reject_rotating_when_the_piece_is_on_the_board', () => {
    // Arrange
    const state = play(start(), new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    const turn = rules.playTurn(state, new RotateFitPieceMove('a'));

    // Assert
    expect(turn).toBeUndefined();
  });

  it.each([
    {
      name: 'placed',
      before: [],
      move: new PlaceFitPieceMove('a', at(0, 0)),
      event: new FitPiecePlaced('a'),
    },
    {
      name: 'removed',
      before: [new PlaceFitPieceMove('a', at(0, 0))],
      move: new RemoveFitPieceMove('a'),
      event: new FitPieceRemoved('a'),
    },
    {
      name: 'rotated',
      before: [],
      move: new RotateFitPieceMove('a'),
      event: new FitPieceRotated('a'),
    },
  ])('should_announce_the_move_when_a_piece_is_$name', ({ before, move, event }) => {
    // Arrange
    const state = play(start(), ...before);

    // Act
    const { events } = rules.playTurn(state, move)!;

    // Assert
    expect(events).toContainEqual(event);
  });

  it('should_win_when_the_figure_is_covered', () => {
    // Arrange
    const state = play(start(), new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    const { newState, events } = rules.playTurn(state, new PlaceFitPieceMove('b', at(0, 1)))!;

    // Assert
    expect(events).toContainEqual(new GameWon());
    expect(rules.canContinue(newState)).toBe(false);
  });

  it('should_go_on_when_the_figure_is_not_covered_even_if_no_piece_fits', () => {
    // Arrange: the second domino turned to point off the figure from every free cell
    const state = play(
      start(),
      new PlaceFitPieceMove('a', at(0, 0)),
      new RotateFitPieceMove('b'),
      new RotateFitPieceMove('b'),
    );

    // Act
    const goesOn = rules.canContinue(state);

    // Assert: there is no defeat (FIT-05)
    expect(goesOn).toBe(true);
  });
});
