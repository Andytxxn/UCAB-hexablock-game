import { GameEventBus } from '@/domain/engine/game-event-bus';
import { RejectionReason } from '@/domain/engine/turn-result';

import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { ApplyMoveUseCase } from './apply-move';

const newMatch = () => new FakeVariantFactory().createMatch(new GameEventBus());

describe('ApplyMoveUseCase', () => {
  it('should_accept_the_move_and_update_the_stats_when_the_move_is_valid', async () => {
    // Arrange
    const match = newMatch();

    // Act
    const result = await new ApplyMoveUseCase().execute({ match, move: FakeMove.adding(5) });

    // Assert
    expect([result.accepted(), match.stats.points]).toEqual([true, 5]);
  });

  it('should_reject_for_invalid_move_and_keep_the_state_when_the_move_is_invalid', async () => {
    // Arrange
    const match = newMatch();
    const before = match.state;

    // Act
    const result = await new ApplyMoveUseCase().execute({ match, move: FakeMove.invalid() });

    // Assert
    expect(result.rejectedFor(RejectionReason.InvalidMove)).toBe(true);
    expect(match.state).toBe(before);
  });
});
