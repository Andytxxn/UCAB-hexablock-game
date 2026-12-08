import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameLost, GameWon } from '../../engine/game-event';
import { RandomPieceSource } from '../../engine/random-piece-source';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexagonShape } from '../../hex/hexagon-shape';
import { ColorStack } from './color-stack';
import { PlaceStackMove } from './place-stack-move';
import { SortRules } from './sort-rules';
import { SortState } from './sort-state';
import { StackCleared } from './stack-cleared';
import { StackPlaced } from './stack-placed';
import { TokensTransferred } from './tokens-transferred';
import { TransferCascade } from './transfer-cascade';

const green = ColorStack.of(['green']);

/** Rules whose next stack is always one green token; `goals` stacks cleared win. */
const rules = (goals = 3) =>
  new SortRules(
    new RandomPieceSource(new FakeRandom([0]), [{ piece: green, weight: 1 }]),
    new TransferCascade(10),
    goals,
  );

/** A state of the given radius with `stacks` ("q,r" → tokens) and `offered` as the stack to place. */
function stateWith(radius: number, stacks: Record<string, string[]>, offered: string[]): SortState {
  const board = HexBoard.empty<ColorStack>(new HexagonShape(radius));
  for (const [key, tokens] of Object.entries(stacks)) {
    const [q, r] = key.split(',').map(Number);
    board.set(HexCoord.of(q, r), ColorStack.of(tokens));
  }
  return new SortState(board, 0, ColorStack.of(offered), { seed: 1, draw: 0 }, 0);
}

const at = (q: number, r: number) => HexCoord.of(q, r);

describe('SortRules', () => {
  it('should_put_the_offered_stack_on_the_cell_and_offer_a_new_one_when_placed', () => {
    // Arrange
    const state = stateWith(2, {}, ['red', 'red']);

    // Act
    const { newState } = rules().playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(newState.board.get(at(0, 0))?.tokens).toEqual(['red', 'red']);
    expect(newState.offered).toBe(green);
    expect(newState.cursor.draw).toBe(1);
    expect(newState.turn).toBe(1);
  });

  it.each([
    { name: 'is_taken', cell: at(0, 0) },
    { name: 'is_off_the_board', cell: at(3, 0) },
  ])('should_reject_the_move_when_the_cell_$name', ({ cell }) => {
    // Arrange
    const state = stateWith(2, { '0,0': ['blue'] }, ['red']);

    // Act
    const turn = rules().playTurn(state, new PlaceStackMove(cell));

    // Assert
    expect(turn).toBeUndefined();
  });

  it('should_announce_the_stack_placed_when_it_goes_on_an_empty_cell', () => {
    // Arrange
    const state = stateWith(2, {}, ['red']);

    // Act
    const { events } = rules().playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new StackPlaced(at(0, 0)));
  });

  it('should_announce_the_tokens_moved_when_the_placed_stack_starts_a_cascade', () => {
    // Arrange
    const state = stateWith(2, { '1,0': ['red', 'red', 'red'] }, ['red', 'red']);

    // Act
    const { events } = rules().playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new TokensTransferred(2));
  });

  it('should_meet_a_goal_when_a_stack_reaches_ten_tokens_of_one_colour', () => {
    // Arrange
    const state = stateWith(2, { '1,0': Array<string>(8).fill('red') }, ['red', 'red']);

    // Act
    const { newState, events } = rules().playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(newState.goalsMet).toBe(1);
    expect(events).toContainEqual(new StackCleared(10));
  });

  it('should_win_when_the_goals_of_the_level_are_met', () => {
    // Arrange
    const state = stateWith(2, { '1,0': Array<string>(8).fill('red') }, ['red', 'red']);

    // Act
    const { newState, events } = rules(1).playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new GameWon());
    expect(rules(1).canContinue(newState)).toBe(false);
  });

  it('should_lose_when_the_placed_stack_fills_the_board', () => {
    // Arrange: every cell but the centre holds a colour of its own, so nothing transfers
    const ring = ['1,0', '1,-1', '0,-1', '-1,0', '-1,1', '0,1'];
    const state = stateWith(1, Object.fromEntries(ring.map((key, i) => [key, [`c${i}`]])), ['red']);

    // Act
    const { newState, events } = rules().playTurn(state, new PlaceStackMove(at(0, 0)))!;

    // Assert
    expect(events).toContainEqual(new GameLost());
    expect(rules().canContinue(newState)).toBe(false);
  });

  it('should_go_on_when_a_cell_is_free_and_goals_are_missing', () => {
    // Arrange
    const state = stateWith(1, { '0,0': ['blue'] }, ['red']);

    // Act
    const goesOn = rules().canContinue(state);

    // Assert
    expect(goesOn).toBe(true);
  });
});
