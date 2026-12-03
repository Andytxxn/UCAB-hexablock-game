import { levelRecord } from '../../../tests/fakes/progress-fixtures';
import { CompletionFirstOrder } from './completion-first-order';
import { LevelState } from './level-state';

const completed = LevelState.Completed;

describe('CompletionFirstOrder', () => {
  it('should_rank_the_candidate_higher_when_only_the_candidate_completed_the_level', () => {
    // Arrange
    const order = new CompletionFirstOrder();
    const current = levelRecord(1, 3, 900);
    const candidate = levelRecord(1, 1, 100, completed);

    // Act
    const better = order.isBetter(candidate, current);

    // Assert
    expect(better).toBe(true);
  });

  it('should_not_rank_the_candidate_higher_when_only_the_current_completed_the_level', () => {
    // Arrange
    const order = new CompletionFirstOrder();
    const current = levelRecord(1, 1, 100, completed);
    const candidate = levelRecord(1, 3, 900);

    // Act
    const better = order.isBetter(candidate, current);

    // Assert
    expect(better).toBe(false);
  });

  it('should_rank_by_the_stats_when_both_have_the_same_state', () => {
    // Arrange
    const order = new CompletionFirstOrder();
    const current = levelRecord(1, 2, 500, completed);
    const candidate = levelRecord(1, 3, 100, completed);

    // Act
    const better = order.isBetter(candidate, current);

    // Assert
    expect(better).toBe(true);
  });
});
