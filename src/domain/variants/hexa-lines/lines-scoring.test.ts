import { GameEvent } from '../../engine/game-event';
import { LinesCleared } from './lines-cleared';
import { LinesScoring } from './lines-scoring';
import { LinesStats } from './lines-stats';
import { PiecePlaced } from './piece-placed';

const scoring = () => new LinesScoring(10, 1);

describe('LinesScoring', () => {
  it('should_start_with_no_score_and_no_streak', () => {
    // Act
    const stats = scoring().initialStats();

    // Assert
    expect(stats).toEqual(new LinesStats(0, 0));
  });

  it.each<{ name: string; before: LinesStats; events: GameEvent[]; after: LinesStats }>([
    {
      name: 'one_point_per_cell_and_no_streak_when_nothing_is_cleared',
      before: new LinesStats(50, 3),
      events: [new PiecePlaced(3)],
      after: new LinesStats(53, 0),
    },
    {
      name: 'the_bonus_times_the_lines_squared_when_a_first_clear_is_a_combo',
      before: new LinesStats(0, 0),
      events: [new PiecePlaced(1), new LinesCleared(2)],
      after: new LinesStats(41, 1),
    },
    {
      name: 'the_bonus_times_the_streak_when_clearing_turns_follow_each_other',
      before: new LinesStats(100, 2),
      events: [new PiecePlaced(1), new LinesCleared(2)],
      after: new LinesStats(221, 3),
    },
  ])('should_add_$name', ({ before, events, after }) => {
    // Act
    const stats = scoring().update(before, events);

    // Assert
    expect(stats).toEqual(after);
  });

  it('should_multiply_the_streak_by_the_streak_multiplier_when_it_is_configured', () => {
    // Arrange: third clearing move in a row, streak × 2 = 6
    const doubled = new LinesScoring(10, 2);

    // Act
    const stats = doubled.update(new LinesStats(100, 2), [new PiecePlaced(1), new LinesCleared(2)]);

    // Assert
    expect(stats).toEqual(new LinesStats(100 + 1 + 10 * 2 * 2 * 6, 3));
  });
});

describe('LinesStats', () => {
  it.each([
    { score: 30, other: 20, better: true },
    { score: 20, other: 20, better: false },
  ])('should_be_better_$better_when_scoring_$score_against_$other', ({ score, other, better }) => {
    // Act
    const result = new LinesStats(score, 0).isBetterThan(new LinesStats(other, 5));

    // Assert
    expect(result).toBe(better);
  });
});
