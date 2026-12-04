import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { GameWon } from '../../engine/game-event';
import { GameEventBus } from '../../engine/game-event-bus';
import { HexDirection } from '../../hex/hex-direction';
import { HexaMergeFactory } from './hexa-merge-factory';
import { DEFAULT_MERGE_CONFIG } from './merge-config';
import { MergeState } from './merge-state';
import { SlideMove } from './slide-move';

/** Every tile on the board as "q,r=value", so two boards compare by content. */
const tilesOf = (state: MergeState) =>
  [...state.board.coords()]
    .filter((c) => !state.board.isEmpty(c))
    .map((c) => `${c.q},${c.r}=${state.board.get(c)!.value}`);

const factory = (randomValues: number[], seed = 7, config = DEFAULT_MERGE_CONFIG) =>
  new HexaMergeFactory(new FakeRandom(randomValues), { next: () => seed }, config);

describe('HexaMergeFactory', () => {
  it('should_start_a_match_with_two_tiles_and_the_seed_given_when_created', () => {
    // Arrange
    const merge = factory([0], 42);

    // Act
    const match = merge.createMatch(new GameEventBus());

    // Assert
    expect(tilesOf(match.state)).toEqual(['-2,0=2', '-2,1=2']);
    expect(match.state.cursor).toEqual({ seed: 42, draw: 4 });
  });

  it('should_drop_a_four_when_the_draw_falls_in_its_quarter', () => {
    // Arrange: 0.8 is past the 75% of the 2
    const merge = factory([0.8, 0]);

    // Act
    const match = merge.createMatch(new GameEventBus());

    // Assert
    expect(tilesOf(match.state)).toEqual(['-2,0=4', '-2,1=2']);
  });

  it('should_undo_one_move_when_the_player_undoes', () => {
    // Arrange
    const match = factory([0]).createMatch(new GameEventBus());
    const before = tilesOf(match.state);
    match.submitMove(new SlideMove(HexDirection.East));

    // Act
    match.undo();

    // Assert
    expect(tilesOf(match.state)).toEqual(before);
  });

  it('should_score_the_merged_values_when_a_move_merges', () => {
    // Arrange: the two starting 2s lie on one south-east line
    const match = factory([0]).createMatch(new GameEventBus());

    // Act
    match.submitMove(new SlideMove(HexDirection.SouthEast));

    // Assert
    expect(match.stats.score).toBe(4);
  });

  it('should_win_at_the_configured_target_when_the_config_changes_it', () => {
    // Arrange: the two starting 2s lie on one south-east line
    const match = factory([0], 7, { ...DEFAULT_MERGE_CONFIG, target: 4 }).createMatch(
      new GameEventBus(),
    );

    // Act
    const turn = match.submitMove(new SlideMove(HexDirection.SouthEast));

    // Assert
    expect(turn?.events).toContainEqual(new GameWon());
  });
});
