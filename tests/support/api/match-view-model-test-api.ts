import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { HexCoord } from '@/domain/hex/hex-coord';
import { GameViewModel } from '@/presentation/viewmodel/game-view-model';
import { TapCell } from '@/presentation/viewmodel/gesture';
import {
  FakeMove,
  FakeState,
  FakeStats,
  FakeVariantFactory,
} from '@tests/support/doubles/fake-variant';
import { FakePresenter } from '@tests/support/doubles/fake-variant-view';
import { RecordingSaveProgress } from '@tests/support/doubles/recording-save-progress';

type FakeViewModel = GameViewModel<FakeMove, FakeState, FakeStats>;

/**
 * Testing API of the match view model (FUN-03, FUN-07, FUN-09): what the match screen shows and reports as
 * the player makes gestures. It runs the real use cases on the fake variant, whose board is one running
 * total shown in its only cell. What each gesture means is said by the test; saving is recorded, because
 * saving once when the match ends is the behaviour.
 */
export class MatchViewModelTestAPI {
  private startTotal = 0;
  private readonly earlier: FakeMove[] = [];
  /** The move the next gesture means; none for a gesture that is no move. */
  private meaning?: FakeMove;
  private readonly saving = new RecordingSaveProgress<FakeMove, FakeState, FakeStats>();
  private viewModel?: FakeViewModel;

  givenTheBoardStartsAt(total: number): this {
    this.startTotal = total;
    return this;
  }

  givenThePlayerHasMadeMovesWorth(...points: number[]): this {
    this.earlier.push(...points.map((p) => FakeMove.adding(p)));
    return this;
  }

  async whenThePlayerMakesAMoveWorth(points: number): Promise<this> {
    return this.gesture(FakeMove.adding(points));
  }

  async whenThePlayerMakesAGestureThatIsNoMove(): Promise<this> {
    return this.gesture(undefined);
  }

  async whenThePlayerMakesTheWinningMove(): Promise<this> {
    return this.gesture(FakeMove.winning());
  }

  async whenThePlayerMakesTheLosingMove(): Promise<this> {
    return this.gesture(FakeMove.losing());
  }

  thenTheBoardShows(total: number): this {
    expect(this.viewModel?.view()?.cells.map((cell) => cell.label)).toEqual([`${total}`]);
    return this;
  }

  thenTheScoreShownIs(points: number): this {
    expect(this.viewModel?.view()?.score).toEqual([{ label: 'match.score', value: `${points}` }]);
    return this;
  }

  thenTheMatchIsReportedAs(outcome: 'playing' | 'won' | 'lost'): this {
    expect(this.viewModel?.outcome()).toBe(outcome);
    return this;
  }

  /** Saved one time, and the end-of-match panel shows that same score. */
  thenTheProgressIsSavedOnceWithAScoreOf(points: number): this {
    expect(this.saving.saved.map((stats) => stats.points)).toEqual([points]);
    expect(this.viewModel?.summary()).toEqual({ score: points });
    return this;
  }

  thenTheProgressIsNotSaved(): this {
    expect(this.saving.saved).toEqual([]);
    expect(this.viewModel?.summary()).toBeUndefined();
    return this;
  }

  private async gesture(meaning: FakeMove | undefined): Promise<this> {
    const viewModel = await this.started();
    this.meaning = meaning;
    await viewModel.play(new TapCell(HexCoord.of(0, 0)));
    return this;
  }

  /** The view model with its match started and the earlier moves made, the first time it is needed. */
  private async started(): Promise<FakeViewModel> {
    if (!this.viewModel) {
      const factory = new FakeVariantFactory(Infinity, this.startTotal);
      this.viewModel = new GameViewModel(
        new StartGameUseCase(factory, new GameEventBus()),
        new ApplyMoveUseCase(),
        new UndoMoveUseCase(),
        new RedoMoveUseCase(),
        this.saving,
        new FakePresenter(),
        { toMove: () => this.meaning },
      );
      await this.viewModel.start();
      for (const move of this.earlier) {
        this.meaning = move;
        await this.viewModel.play(new TapCell(HexCoord.of(0, 0)));
      }
    }
    return this.viewModel;
  }
}
