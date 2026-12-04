import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { FakeMove, FakeVariantFactory } from '../../../tests/fakes/fake-variant';
import { FakePresenter, FixedMoveMapper } from '../../../tests/fakes/fake-variant-view';

import { GameViewModel } from './game-view-model';
import { Swipe } from './gesture';
import { MatchOutcome } from './match-outcome';

async function startedViewModel(move: FakeMove) {
  const viewModel = new GameViewModel(
    new StartGameUseCase(new FakeVariantFactory(), new GameEventBus()),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    new FakePresenter(),
    new FixedMoveMapper(move),
  );
  await viewModel.start();
  return viewModel;
}

describe('GameViewModel', () => {
  it('should_show_new_view_when_a_gesture_is_played', async () => {
    // Arrange
    const viewModel = await startedViewModel(FakeMove.adding(5));

    // Act
    await viewModel.play(new Swipe(0, 100));

    // Assert
    expect(viewModel.view()?.cells[0].label).toBe('5');
  });

  it('should_report_won_when_turn_contains_game_won', async () => {
    // Arrange
    const viewModel = await startedViewModel(FakeMove.winning());

    // Act
    await viewModel.play(new Swipe(0, 100));

    // Assert
    expect(viewModel.outcome()).toBe(MatchOutcome.Won);
  });
});
