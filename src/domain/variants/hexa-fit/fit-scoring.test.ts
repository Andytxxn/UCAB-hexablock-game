import { FakeClock } from '../../../../tests/fakes/fake-clock';
import { GameWon } from '../../engine/game-event';
import { LevelState } from '../../progress/level-state';
import { FitScoring } from './fit-scoring';
import { FitStats } from './fit-stats';

const par = { number: 2, parMoves: 5, parSeconds: 60 };
/** A match that started at 0 and is looked at `seconds` later. */
const scoringAt = (seconds: number) => new FitScoring(par, new FakeClock(0, seconds * 1000));
const playing = (moves: number) => new FitStats(2, LevelState.Unlocked, 0, moves, 0, 0);

describe('FitScoring', () => {
  it('should_start_unlocked_with_no_moves_and_no_score', () => {
    // Act
    const stats = scoringAt(0).initialStats();

    // Assert
    expect(stats).toEqual(playing(0));
  });

  it('should_count_a_move_and_score_nothing_when_the_figure_is_not_covered', () => {
    // Act
    const stats = scoringAt(10).update(playing(2), []);

    // Assert
    expect(stats).toEqual(playing(3));
  });

  it.each([
    { name: 'two_stars_for_the_time_alone', before: 5, seconds: 50, stars: 2, score: 2491 },
    { name: 'three_stars_within_both_pars', before: 3, seconds: 40, stars: 3, score: 3633 },
    {
      name: 'one_star_and_no_bonus_far_past_both_pars',
      before: 29,
      seconds: 500,
      stars: 1,
      score: 1000,
    },
  ])('should_give_$name_when_the_level_is_completed', ({ before, seconds, stars, score }) => {
    // Act
    const stats = scoringAt(seconds).update(playing(before), [new GameWon()]);

    // Assert
    expect(stats).toEqual(new FitStats(2, LevelState.Completed, stars, before + 1, seconds, score));
  });

  it('should_keep_a_zero_score_with_the_time_spent_when_the_match_ends_unfinished', () => {
    // Act
    const stats = scoringAt(30).final(playing(4));

    // Assert
    expect(stats).toEqual(new FitStats(2, LevelState.Unlocked, 0, 4, 30, 0));
  });
});

describe('FitStats', () => {
  it.each([
    { score: 2491, other: 2375, better: true },
    { score: 2375, other: 2375, better: false },
  ])('should_be_better_$better_when_scoring_$score_against_$other', ({ score, other, better }) => {
    // Act
    const result = new FitStats(1, LevelState.Completed, 2, 6, 50, score).isBetterThan(
      new FitStats(1, LevelState.Completed, 2, 5, 90, other),
    );

    // Assert
    expect(result).toBe(better);
  });
});
