import { GameEvent, GameWon } from '../../engine/game-event';
import { LevelState } from '../../progress/level-state';
import { SortScoring } from './sort-scoring';
import { SortStats } from './sort-stats';
import { StackCleared } from './stack-cleared';
import { TokensTransferred } from './tokens-transferred';

const scoring = () => new SortScoring(4, { clearedToken: 10, transferredToken: 1 });

describe('SortScoring', () => {
  it('should_start_the_level_unlocked_with_no_score', () => {
    // Act
    const stats = scoring().initialStats();

    // Assert
    expect(stats).toEqual(new SortStats(4, LevelState.Unlocked, 0));
  });

  it.each<{ name: string; events: GameEvent[]; after: SortStats }>([
    {
      name: 'one_point_per_token_transferred',
      events: [new TokensTransferred(5)],
      after: new SortStats(4, LevelState.Unlocked, 5),
    },
    {
      name: 'ten_points_per_token_cleared',
      events: [new TokensTransferred(2), new StackCleared(10), new StackCleared(11)],
      after: new SortStats(4, LevelState.Unlocked, 2 + 210),
    },
    {
      name: 'the_completed_state_when_the_level_is_won',
      events: [new StackCleared(10), new GameWon()],
      after: new SortStats(4, LevelState.Completed, 100),
    },
  ])('should_add_$name', ({ events, after }) => {
    // Act
    const stats = scoring().update(new SortStats(4, LevelState.Unlocked, 0), events);

    // Assert
    expect(stats).toEqual(after);
  });
});

describe('SortStats', () => {
  it.each([
    {
      name: 'completed_beats_a_higher_unlocked',
      a: [LevelState.Completed, 10],
      b: [LevelState.Unlocked, 99],
      better: true,
    },
    {
      name: 'higher_score_beats_lower_when_both_completed',
      a: [LevelState.Completed, 50],
      b: [LevelState.Completed, 40],
      better: true,
    },
    {
      name: 'a_tie_is_not_better',
      a: [LevelState.Completed, 50],
      b: [LevelState.Completed, 50],
      better: false,
    },
  ] as const)('should_rank_$name', ({ a, b, better }) => {
    // Act
    const result = new SortStats(1, a[0], a[1]).isBetterThan(new SortStats(1, b[0], b[1]));

    // Assert
    expect(result).toBe(better);
  });
});
