import { GameEventBus } from '@/domain/engine/game-event-bus';

import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { RedoMoveUseCase } from './redo-move';

describe('RedoMoveUseCase', () => {
  it('should_reapply_the_undone_move_when_redoing_after_an_undo', async () => {
    // Arrange
    const match = new FakeVariantFactory(1).createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(4));
    match.undo();

    // Act
    await new RedoMoveUseCase().execute({ match });

    // Assert
    expect([match.state.total, match.stats.points]).toEqual([4, 4]);
  });
});
