import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameLost } from '../../engine/game-event';
import { RandomPieceSource } from '../../engine/random-piece-source';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexagonShape } from '../../hex/hexagon-shape';
import { Piece } from '../../hex/piece';
import { Color } from './color';
import { LinesCleared } from './lines-cleared';
import { LinesRules } from './lines-rules';
import { LinesState } from './lines-state';
import { PiecePlaced } from './piece-placed';
import { PlacePieceMove } from './place-piece-move';
import { Tray } from '../../engine/tray';
import { TrayDealer } from './tray-dealer';
import { TrayPiece } from './tray-piece';

const single = new TrayPiece(Piece.of([HexCoord.of(0, 0)]), 'red');
const bar = new TrayPiece(Piece.of([HexCoord.of(0, 0), HexCoord.of(1, 0)]), 'blue');
const longBar = new TrayPiece(Piece.of([0, 1, 2, 3, 4].map((q) => HexCoord.of(q, 0))), 'green');

/** Rules whose new trays are always three single cells. */
const rules = () =>
  new LinesRules(
    new TrayDealer(new RandomPieceSource(new FakeRandom([0]), [{ piece: single, weight: 1 }]), 3),
  );

/** A state of the given radius with `filled` cells ("q,r") and the given tray. */
function stateWith(radius: number, filled: string[], tray: (TrayPiece | undefined)[]): LinesState {
  const board = HexBoard.empty<Color>(new HexagonShape(radius));
  for (const key of filled) {
    const [q, r] = key.split(',').map(Number);
    board.set(HexCoord.of(q, r), 'grey');
  }
  // A used slot still holds a piece; which one does not matter.
  const offer = tray.reduce((t, p, i) => (p ? t : t.use(i)), Tray.of(tray.map((p) => p ?? single)));
  return new LinesState(board, 0, offer, { seed: 1, draw: 0 });
}

const at = (q: number, r: number) => HexCoord.of(q, r);
const filledCount = (state: LinesState) =>
  [...state.board.coords()].filter((c) => !state.board.isEmpty(c)).length;

describe('LinesRules', () => {
  it('should_paint_the_cells_and_use_the_slot_when_the_piece_fits', () => {
    // Arrange
    const state = stateWith(2, [], [bar, single, single]);

    // Act
    const { newState } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(newState.board.get(at(0, 0))).toBe('blue');
    expect(newState.board.get(at(1, 0))).toBe('blue');
    expect(newState.tray.piece(0)).toBeUndefined();
    expect(newState.turn).toBe(1);
  });

  it('should_announce_the_cells_placed_when_a_piece_is_placed', () => {
    // Arrange
    const state = stateWith(2, [], [bar, single, single]);

    // Act
    const { events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new PiecePlaced(2));
  });

  it.each([
    { name: 'overlaps_a_filled_cell', filled: ['1,0'], slot: 0, origin: at(0, 0) },
    { name: 'sticks_out_of_the_board', filled: [], slot: 0, origin: at(2, 0) },
    { name: 'comes_from_a_used_slot', filled: [], slot: 1, origin: at(0, 0) },
  ])('should_reject_the_move_when_the_piece_$name', ({ filled, slot, origin }) => {
    // Arrange
    const state = stateWith(2, filled, [bar, undefined, single]);

    // Act
    const turn = rules().playTurn(state, new PlacePieceMove(slot, origin));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_clear_a_line_when_the_piece_completes_it', () => {
    // Arrange: the east-west line through the centre misses only its centre
    const state = stateWith(2, ['-2,0', '-1,0', '1,0', '2,0'], [single, single, single]);

    // Act
    const { newState, events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(filledCount(newState)).toBe(0);
    expect(events).toContainEqual(new LinesCleared(1));
  });

  it('should_clear_three_lines_when_piece_completes_all_axes', () => {
    // Arrange: the three lines through the centre miss only the centre
    const lines = ['-2,0', '-1,0', '1,0', '2,0', '0,-2', '0,-1', '0,1', '0,2'];
    const diagonal = ['-2,2', '-1,1', '1,-1', '2,-2'];
    const state = stateWith(2, [...lines, ...diagonal], [single, single, single]);

    // Act
    const { newState, events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(filledCount(newState)).toBe(0);
    expect(events).toContainEqual(new LinesCleared(3));
  });

  it('should_not_announce_a_clear_when_no_line_is_completed', () => {
    // Arrange
    const state = stateWith(2, [], [single, single, single]);

    // Act
    const { events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(events.some((e) => e instanceof LinesCleared)).toBe(false);
  });

  it('should_deal_a_new_tray_when_the_last_piece_is_used', () => {
    // Arrange
    const state = stateWith(2, [], [undefined, undefined, bar]);

    // Act
    const { newState } = rules().playTurn(state, new PlacePieceMove(2, at(0, 0)))!;

    // Assert
    expect(newState.tray.pieces()).toEqual([single, single, single]);
    expect(newState.cursor.draw).toBe(3);
  });

  it('should_lose_when_no_piece_left_in_the_tray_fits', () => {
    // Arrange: a radius-1 board is 3 cells wide, so the bar of 5 never fits
    const state = stateWith(1, [], [single, longBar, undefined]);

    // Act
    const { newState, events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new GameLost());
    expect(rules().canContinue(newState)).toBe(false);
  });

  it('should_go_on_when_a_piece_of_the_tray_fits_somewhere', () => {
    // Arrange
    const state = stateWith(1, ['0,0'], [bar, undefined, undefined]);

    // Act
    const goesOn = rules().canContinue(state);

    // Assert
    expect(goesOn).toBe(true);
  });
});
