import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameEventBus } from '../../engine/game-event-bus';
import { HexCoord } from '../../hex/hex-coord';
import { Difficulty } from '../../levels/difficulty';
import { LevelState } from '../../progress/level-state';
import { HexaSortFactory } from './hexa-sort-factory';
import { HEXA_SORT } from './hexa-sort-id';
import { PlaceStackMove } from './place-stack-move';
import { DEFAULT_SORT_CONFIG } from './sort-config';
import { SortLevel } from './sort-level';

const level = (goals: number, colors: string[]): SortLevel => ({
  id: 'hexa-sort-3',
  gameId: HEXA_SORT,
  number: 3,
  difficulty: Difficulty.Easy,
  goals,
  colors,
});

/** Draw 0 every time: each stack is two tokens of the level's first colour. */
const factory = (seed = 7) => new HexaSortFactory(new FakeRandom([0]), { next: () => seed });

describe('HexaSortFactory', () => {
  it('should_start_on_an_empty_radius_2_board_offering_a_stack_of_the_level_colours', () => {
    // Act
    const { state } = factory(42).createMatch(new GameEventBus(), level(3, ['blue', 'red']));

    // Assert
    const coords = [...state.board.coords()];
    expect(coords).toHaveLength(19);
    expect(coords.every((c) => state.board.isEmpty(c))).toBe(true);
    expect(state.offered.tokens).toEqual(['blue', 'blue']);
    expect(state.cursor.seed).toBe(42);
  });

  it('should_reject_the_config_when_a_new_stack_could_already_hold_a_full_run', () => {
    // Arrange: a one-colour stack of 10 would be born cleared, and only a transfer clears
    const config = {
      ...DEFAULT_SORT_CONFIG,
      stacks: { ...DEFAULT_SORT_CONFIG.stacks, maxHeight: DEFAULT_SORT_CONFIG.clearAt },
    };

    // Act
    const create = () => new HexaSortFactory(new FakeRandom([0]), { next: () => 7 }, config);

    // Assert
    expect(create).toThrow(RangeError);
  });

  it('should_refuse_to_start_when_no_level_is_given', () => {
    // Act
    const start = () => factory().createMatch(new GameEventBus());

    // Assert
    expect(start).toThrow(RangeError);
  });

  it('should_complete_the_level_with_its_score_when_its_goals_are_met', () => {
    // Arrange: pairs of red dropped next to the centre pile up there until it holds 10
    const match = factory().createMatch(new GameEventBus(), level(1, ['red']));
    match.submitMove(new PlaceStackMove(HexCoord.of(0, 0)));

    // Act
    for (let i = 0; i < 4; i++) match.submitMove(new PlaceStackMove(HexCoord.of(1, 0)));

    // Assert: 4 transfers of 2 tokens, then 10 tokens cleared
    expect(match.stats.state).toBe(LevelState.Completed);
    expect(match.stats.score).toBe(8 + 100);
    expect(match.stats.number).toBe(3);
  });

  it('should_not_undo_when_a_stack_was_placed', () => {
    // Arrange
    const match = factory().createMatch(new GameEventBus(), level(3, ['red']));

    // Act
    match.submitMove(new PlaceStackMove(HexCoord.of(0, 0)));

    // Assert
    expect(match.canUndo()).toBe(false);
  });
});
