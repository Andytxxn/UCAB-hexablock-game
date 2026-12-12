import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { GetBestResultUseCase } from '@/application/use-cases/get-best-result';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { HexCoord } from '@/domain/hex/hex-coord';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { GameViewModel } from '@/presentation/viewmodel/game-view-model';
import { TapCell } from '@/presentation/viewmodel/gesture';
import {
  FakeMove,
  FakeState,
  FakeStats,
  FakeVariantFactory,
} from '@tests/support/doubles/fake-variant';
import { FakePresenter } from '@tests/support/doubles/fake-variant-view';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { RecordingSaveProgress } from '@tests/support/doubles/recording-save-progress';
import { FakeProgressMother } from '@tests/support/mothers/fake-progress-mother';
import { LevelMother } from '@tests/support/mothers/level-mother';

type FakeViewModel = GameViewModel<FakeMove, FakeState, FakeStats>;

/**
 * Testing API of the match view model (FUN-03, FUN-07, FUN-09): what the match screen shows and reports as
 * the player makes gestures. It runs the real use cases on the fake variant, whose board is one running
 * total shown in its only cell. What each gesture means is said by the test; saving is recorded, because
 * saving once when the match ends is the behaviour, and it goes to progress kept in memory, where the best
 * match is read from.
 */
export class MatchViewModelTestAPI {
  private startTotal = 0;
  private readonly earlier: FakeMove[] = [];
  /** The move the next gesture means; none for a gesture that is no move. */
  private meaning?: FakeMove;
  private saving = new RecordingSaveProgress<FakeMove, FakeState, FakeStats>();
  /** The best match the device keeps of the game, when a test says there is one. */
  private bestOnRecord = FakeProgressMother.neverPlayed();
  private viewModel?: FakeViewModel;
  private onALevel = false;
  /** How many saves there were before the player left, so a then… sees only what leaving saved. */
  private savesBeforeLeaving = 0;

  givenTheBoardStartsAt(total: number): this {
    this.startTotal = total;
    return this;
  }

  givenTheBestMatchOnRecordScored(points: number): this {
    this.bestOnRecord = FakeProgressMother.withAHighScoreOf(points);
    return this;
  }

  givenThePlayerHasMadeMovesWorth(...points: number[]): this {
    this.earlier.push(...points.map((p) => FakeMove.adding(p)));
    return this;
  }

  givenTheMatchIsPlayedOnALevel(): this {
    this.onALevel = true;
    return this;
  }

  givenThePlayerHas(what: 'made_no_move' | 'lost_the_match'): this {
    if (what === 'lost_the_match') this.earlier.push(FakeMove.losing());
    return this;
  }

  /** The screen closes, or the app goes to the background, in the middle of the match. */
  async whenThePlayerLeavesTheMatch(): Promise<this> {
    const viewModel = await this.started();
    this.savesBeforeLeaving = this.saving.saved.length;
    await viewModel.saveUnfinished();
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

  async whenThePlayerUndoes(): Promise<this> {
    const viewModel = await this.started();
    await viewModel.undo();
    return this;
  }

  /** The film of the last turn, as the total each of its frames shows on the board. */
  thenTheFilmOfTheTurnShows(...totals: number[]): this {
    const frames = this.viewModel?.view()?.frames ?? [];
    expect(frames.map((frame) => frame.cells.map((cell) => cell.label))).toEqual(
      totals.map((total) => [`${total}`]),
    );
    return this;
  }

  thenThereIsNoFilmToShow(): this {
    expect(this.viewModel?.view()?.frames).toBeUndefined();
    return this;
  }

  /** What the score panel shows as the best result: a score, or a dash when there is none. */
  thenTheBestShownIs(best: string): this {
    const line = this.viewModel?.view()?.score.find(({ label }) => label === 'match.best');
    expect(line?.value).toBe(best);
    return this;
  }

  thenTheBoardShows(total: number): this {
    expect(this.viewModel?.view()?.cells.map((cell) => cell.label)).toEqual([`${total}`]);
    return this;
  }

  thenTheScoreShownIs(points: number): this {
    const line = this.viewModel?.view()?.score.find(({ label }) => label === 'match.score');
    expect(line?.value).toBe(`${points}`);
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

  /** Leaving saved that score once; the match goes on, so there is no end-of-match summary. */
  thenLeavingSavedAScoreOf(points: number): this {
    expect(this.savedOnLeaving()).toEqual([points]);
    expect(this.viewModel?.summary()).toBeUndefined();
    return this;
  }

  thenLeavingSavedNothing(): this {
    expect(this.savedOnLeaving()).toEqual([]);
    return this;
  }

  private savedOnLeaving(): number[] {
    return this.saving.saved.slice(this.savesBeforeLeaving).map((stats) => stats.points);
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
      const progress = new InMemoryProgressRepository<EndlessProgress<FakeStats>>(
        () => FakeProgressMother.neverPlayed(),
        this.bestOnRecord,
      );
      this.saving = new RecordingSaveProgress(new SaveProgressUseCase(factory, progress));
      this.viewModel = new GameViewModel(
        new StartGameUseCase(factory, new GameEventBus()),
        new ApplyMoveUseCase(),
        new UndoMoveUseCase(),
        new RedoMoveUseCase(),
        this.saving,
        new GetBestResultUseCase(factory, progress),
        new FakePresenter(),
        { toMove: () => this.meaning },
      );
      await this.viewModel.start(this.onALevel ? LevelMother.of('fake-game', 1) : undefined);
      for (const move of this.earlier) {
        this.meaning = move;
        await this.viewModel.play(new TapCell(HexCoord.of(0, 0)));
      }
    }
    return this.viewModel;
  }
}
