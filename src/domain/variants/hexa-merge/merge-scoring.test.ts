import { GameWon } from '../../engine/game-event';
import { HexBoard } from '../../hex/hex-board';
import { HexagonShape } from '../../hex/hexagon-shape';
import { MergeScoring } from './merge-scoring';
import { MergeState } from './merge-state';
import { MergeStats } from './merge-stats';
import { TilesMerged } from './tiles-merged';

const anyState = new MergeState(HexBoard.empty(new HexagonShape(2)), 0, { seed: 1, draw: 0 });

describe('MergeScoring', () => {
  it('should_add_the_value_of_every_merged_tile_when_a_turn_merges', () => {
    // Arrange
    const scoring = new MergeScoring();

    // Act
    const stats = scoring.update(new MergeStats(10), anyState, anyState, [
      new TilesMerged([4, 8]),
      new GameWon(),
    ]);

    // Assert
    expect(stats.score).toBe(22);
  });

  it('should_start_a_match_with_no_score', () => {
    // Arrange
    const scoring = new MergeScoring();

    // Act
    const stats = scoring.initialStats();

    // Assert
    expect(stats.score).toBe(0);
  });
});

describe('MergeStats', () => {
  it('should_beat_a_match_when_its_score_is_higher', () => {
    // Arrange
    const better = new MergeStats(20);

    // Act
    const beats = better.isBetterThan(new MergeStats(10));

    // Assert
    expect(beats).toBe(true);
  });

  it('should_not_beat_a_match_when_the_scores_tie', () => {
    // Arrange
    const same = new MergeStats(10);

    // Act
    const beats = same.isBetterThan(new MergeStats(10));

    // Assert
    expect(beats).toBe(false);
  });
});
