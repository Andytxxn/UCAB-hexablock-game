import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameLost, GameWon } from '../../engine/game-event';
import { RandomPieceSource } from '../../engine/random-piece-source';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexDirection } from '../../hex/hex-direction';
import { HexagonShape } from '../../hex/hexagon-shape';
import { MergeRules } from './merge-rules';
import { MergeState } from './merge-state';
import { NumberTile } from './number-tile';
import { SlideMove } from './slide-move';
import { TileDrop } from './tile-drop';
import { TilesMerged } from './tiles-merged';
import { TilesSlid } from './tiles-slid';

/** Rules whose new tile is always a 2 on the first empty cell, reaching `target` wins. */
function rules(target = 2048): MergeRules {
  const random = new FakeRandom([0]);
  const tiles = new RandomPieceSource(random, [{ piece: new NumberTile(2), weight: 1 }]);
  return new MergeRules(new TileDrop(random, tiles), new NumberTile(target));
}

/** A radius-2 state with the given tiles, by "q,r" key. */
function stateWith(tiles: Record<string, number>): MergeState {
  const board = HexBoard.empty<NumberTile>(new HexagonShape(2));
  for (const [key, value] of Object.entries(tiles)) {
    const [q, r] = key.split(',').map(Number);
    board.set(HexCoord.of(q, r), new NumberTile(value));
  }
  return new MergeState(board, 0, { seed: 1, draw: 0 });
}

const valueAt = (state: MergeState, q: number, r: number) =>
  state.board.get(HexCoord.of(q, r))?.value;
const tileCount = (state: MergeState) =>
  [...state.board.coords()].filter((c) => !state.board.isEmpty(c)).length;

describe('MergeRules', () => {
  it('should_slide_a_tile_to_the_edge_when_sliding_towards_it', () => {
    // Arrange
    const state = stateWith({ '0,0': 8 });

    // Act
    const { newState } = rules().playTurn(state, new SlideMove(HexDirection.East))!;

    // Assert
    expect(valueAt(newState, 2, 0)).toBe(8);
    expect(valueAt(newState, 0, 0)).toBeUndefined();
  });

  it('should_announce_the_slide_when_it_changes_the_board_without_merging', () => {
    // Arrange
    const state = stateWith({ '0,0': 8 });

    // Act
    const { events } = rules().playTurn(state, new SlideMove(HexDirection.East))!;

    // Assert
    expect(events).toContainEqual(new TilesSlid(HexDirection.East));
  });

  it('should_merge_two_equal_tiles_into_their_double_when_they_collide', () => {
    // Arrange
    const state = stateWith({ '-1,0': 4, '1,0': 4 });

    // Act
    const { newState, events } = rules().playTurn(state, new SlideMove(HexDirection.West))!;

    // Assert
    expect(valueAt(newState, -2, 0)).toBe(8);
    expect(events).toContainEqual(new TilesMerged([8]));
  });

  it('should_drop_a_new_tile_and_count_the_turn_when_a_slide_is_played', () => {
    // Arrange
    const state = stateWith({ '0,0': 8 });

    // Act
    const { newState } = rules().playTurn(state, new SlideMove(HexDirection.East))!;

    // Assert
    expect(tileCount(newState)).toBe(2);
    expect(newState.turn).toBe(1);
    expect(newState.cursor.draw).toBe(2);
  });

  it('should_reject_a_slide_when_it_changes_nothing', () => {
    // Arrange
    const state = stateWith({ '2,0': 8 });

    // Act
    const turn = rules().playTurn(state, new SlideMove(HexDirection.East));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_win_when_a_merge_makes_the_target_tile', () => {
    // Arrange
    const state = stateWith({ '0,0': 4, '1,0': 4 });
    const game = rules(8);

    // Act
    const { newState, events } = game.playTurn(state, new SlideMove(HexDirection.East))!;

    // Assert
    expect(events).toContainEqual(new GameWon());
    expect(game.canContinue(newState)).toBe(false);
  });

  it('should_lose_when_no_slide_changes_the_board_after_the_move', () => {
    // Arrange: a full board of different tiles but for the east end of the middle row; the drop fills its west end
    const tiles: Record<string, number> = {};
    let value = 8;
    for (const c of new HexagonShape(2).allCoords()) {
      if (!c.equals(HexCoord.of(2, 0))) tiles[`${c.q},${c.r}`] = value *= 2;
    }
    const state = stateWith(tiles);
    const game = rules(2 ** 40);

    // Act
    const { newState, events } = game.playTurn(state, new SlideMove(HexDirection.East))!;

    // Assert
    expect(events).toContainEqual(new GameLost());
    expect(game.canContinue(newState)).toBe(false);
  });

  it('should_continue_when_a_slide_can_still_change_the_board', () => {
    // Arrange
    const state = stateWith({ '0,0': 2 });

    // Act
    const going = rules().canContinue(state);

    // Assert
    expect(going).toBe(true);
  });
});
