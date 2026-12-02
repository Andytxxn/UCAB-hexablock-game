import { GameEventBus } from '@/domain/engine/game-event-bus';

import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { UndoMoveUseCase } from './undo-move';

const matchAfterTwoMoves = (undoLimit: number) => {
  const match = new FakeVariantFactory(undoLimit).createMatch(new GameEventBus());
  match.submitMove(FakeMove.adding(2));
  match.submitMove(FakeMove.adding(5));
  return match;
};

describe('UndoMoveUseCase', () => {
  it('should_restore_the_state_and_stats_before_the_last_move_when_the_variant_allows_undo', async () => {
    // Arrange
    const match = matchAfterTwoMoves(1);

    // Act
    await new UndoMoveUseCase().execute({ match });

    // Assert
    expect([match.state.total, match.stats.points]).toEqual([2, 2]);
  });

  it('should_leave_the_match_unchanged_when_the_variant_has_no_undo', async () => {
    // Arrange
    const match = matchAfterTwoMoves(0);

    // Act
    await new UndoMoveUseCase().execute({ match });

    // Assert
    expect([match.state.total, match.stats.points]).toEqual([7, 7]);
  });
});
