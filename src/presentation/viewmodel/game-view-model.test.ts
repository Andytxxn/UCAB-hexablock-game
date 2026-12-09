import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { fakeLevel } from '../../../tests/fakes/fake-level';
import {
  FakeMove,
  FakeState,
  FakeStats,
  FakeVariantFactory,
} from '../../../tests/fakes/fake-variant';
import {
  FakePresenter,
  FixedMoveMapper,
  ScriptedMoveMapper,
} from '../../../tests/fakes/fake-variant-view';
import { RecordingSaveProgress } from '../../../tests/fakes/recording-save-progress';

import { GameView } from './game-view';
import { GameViewModel } from './game-view-model';
import { IGestureMapper } from './gesture-mapper';
import { Swipe } from './gesture';
import { MatchOutcome } from './match-outcome';
import { MatchSummary } from './match-summary';
import { IStatePresenter } from './state-presenter';

/** Shows the id of the level it is given as the only score line, so a test sees which level reached it. */
class LevelIdPresenter implements IStatePresenter<FakeState, FakeStats> {
  present(_state: FakeState, _stats: FakeStats, level?: LevelDefinition): GameView {
    return { cells: [], score: [{ label: 'level', value: level?.id ?? '-' }], pieces: [] };
  }

  summarize(stats: FakeStats): MatchSummary {
    return { score: stats.points };
  }
}

async function startedViewModel(
  mapper: IGestureMapper<FakeMove, FakeState>,
  save = new RecordingSaveProgress<FakeMove, FakeState, FakeStats>(),
) {
  const viewModel = new GameViewModel(
    new StartGameUseCase(new FakeVariantFactory(), new GameEventBus()),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    save,
    new FakePresenter(),
    mapper,
  );
  await viewModel.start();
  return viewModel;
}

describe('GameViewModel', () => {
  it('should_pass_the_started_level_to_the_presenter_when_viewing', async () => {
    // Arrange
    const viewModel = new GameViewModel(
      new StartGameUseCase(new FakeVariantFactory(), new GameEventBus()),
      new ApplyMoveUseCase(),
      new UndoMoveUseCase(),
      new RedoMoveUseCase(),
      new RecordingSaveProgress<FakeMove, FakeState, FakeStats>(),
      new LevelIdPresenter(),
      new FixedMoveMapper(FakeMove.adding(1)),
    );
    await viewModel.start(fakeLevel('fake-game', 7));

    // Act
    const view = viewModel.view();

    // Assert
    expect(view?.score[0].value).toBe('fake-game-7');
  });

  it('should_show_new_view_when_a_gesture_is_played', async () => {
    // Arrange
    const viewModel = await startedViewModel(new FixedMoveMapper(FakeMove.adding(5)));

    // Act
    await viewModel.play(new Swipe(0, 100));

    // Assert
    expect(viewModel.view()?.cells[0].label).toBe('5');
  });

  it('should_report_won_when_turn_contains_game_won', async () => {
    // Arrange
    const viewModel = await startedViewModel(new FixedMoveMapper(FakeMove.winning()));

    // Act
    await viewModel.play(new Swipe(0, 100));

    // Assert
    expect(viewModel.outcome()).toBe(MatchOutcome.Won);
  });

  it('should_save_once_with_the_final_score_when_the_match_ends_and_never_while_playing', async () => {
    // Arrange
    const save = new RecordingSaveProgress<FakeMove, FakeState, FakeStats>();
    const moves = [FakeMove.adding(4), FakeMove.winning(3), FakeMove.losing()];
    const viewModel = await startedViewModel(new ScriptedMoveMapper(moves), save);
    const swipe = new Swipe(0, 100);

    // Act
    for (let turn = 0; turn < moves.length; turn++) await viewModel.play(swipe);

    // Assert
    expect(save.saved.map((stats) => stats.points)).toEqual([7]);
    expect(viewModel.summary()).toEqual({ score: 7 });
  });
});
