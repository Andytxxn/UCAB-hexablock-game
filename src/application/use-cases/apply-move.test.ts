import { GameEventBus } from '@/domain/engine/game-event-bus';

import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { ApplyMoveUseCase } from './apply-move';

const newMatch = () => new FakeVariantFactory().createMatch(new GameEventBus());

describe('ApplyMoveUseCase', () => {
  it('should_accept_the_move_and_update_the_stats_when_the_move_is_valid', async () => {
    // Arrange
    const match = newMatch();

    // Act
    const turn = await new ApplyMoveUseCase().execute({ match, move: FakeMove.adding(5) });

    // Assert
    expect(turn?.newState).toBe(match.state);
    expect(match.stats.points).toBe(5);
  });

  it('should_reject_the_move_and_keep_the_state_when_the_move_is_invalid', async () => {
    // Arrange
    const match = newMatch();
    const before = match.state;

    // Act
    const turn = await new ApplyMoveUseCase().execute({ match, move: FakeMove.invalid() });

    // Assert
    expect(turn).toBeUndefined();
    expect(match.state).toBe(before);
  });
});
