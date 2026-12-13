import { GameEvent } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { LinesCleared } from '@/domain/variants/hexa-lines/lines-cleared';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { TilesSlid } from '@/domain/variants/hexa-merge/tiles-slid';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { StackCleared } from '@/domain/variants/hexa-sort/stack-cleared';
import { StackPlaced } from '@/domain/variants/hexa-sort/stack-placed';
import { TokensTransferred } from '@/domain/variants/hexa-sort/tokens-transferred';
import { FitPresenter } from '@/presentation/variants/hexa-fit/fit-presenter';
import { LinesPresenter } from '@/presentation/variants/hexa-lines/lines-presenter';
import { MergePresenter } from '@/presentation/variants/hexa-merge/merge-presenter';
import { SortPresenter } from '@/presentation/variants/hexa-sort/sort-presenter';
import { Frame, GameView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { FakeRandom } from '@tests/support/doubles/fake-random';

import { Cell, coordOf, sorted } from '../cell';
import { DIRECTIONS } from '../direction';
import { FitLevelMother } from '../mothers/fit-level-mother';
import { MatchResultMother } from '../mothers/match-result-mother';
import { MergeBoardMother } from '../mothers/merge-board-mother';
import { Run, SortBoardMother } from '../mothers/sort-board-mother';
import { SortLevelMother } from '../mothers/sort-level-mother';

/** How the screen paints the tokens these tests use. */
const TOKEN_ON_SCREEN: Record<'color1' | 'color6', string> = {
  color1: '#FF5A5F',
  color6: '#3FA9FF',
};

/** What a slot of the tray shows: a piece on offer, the hollow a piece on the board left, or nothing. */
export type SlotShown = 'a piece' | 'a hollow' | 'empty';

interface Shown {
  readonly view: GameView;
  readonly summary: MatchSummary;
  /** The film of the turn the test describes; none when it describes only a position. */
  readonly film?: readonly Frame[];
}

/** Something that travels over the board in a frame of the film, as a test writes it. */
export interface Travelling {
  readonly from: Cell;
  /** Absent for what leaves the board. */
  readonly to?: Cell;
  /** The text on it. */
  readonly reads: string;
}

/**
 * Testing API of what the player sees (FUN-03, FUN-06): the board, the tray and the summary each game's
 * presenter makes of a match. The Hexa Lines and Hexa Fit matches are real ones, played up to the moment the
 * test describes; the Hexa Sort match is the position the test describes. The Hexa Fit match is level 1 of
 * `FitLevelMother`: piece `a` in slot 0 fits on [0, 0], piece `b` in slot 1 on [0, 1].
 */
export class MatchViewTestAPI {
  private sortBoard = SortBoardMother.empty();
  private sortOffered = SortBoardMother.stack([[2, 'color1']]);
  private show: () => Shown = () => this.hexaSort();
  private shown?: Shown;

  givenAHexaLinesMatchWhereThePieceOfSlotWasPlaced(slot: number): this {
    this.show = () => {
      const factory = new HexaLinesFactory(new FakeRandom([0]), { next: () => 1 });
      const match = factory.createMatch(new GameEventBus());
      match.submitMove(new PlacePieceMove(slot, coordOf([0, 0])));
      const presenter = new LinesPresenter();
      return {
        view: presenter.present(match.state, match.stats),
        summary: presenter.summarize(match.finalStats()),
      };
    };
    return this;
  }

  givenAHexaFitMatchWhereTheFirstPieceIsOnTheBoard(): this {
    this.show = () => this.hexaFit(['a', [0, 0]]);
    return this;
  }

  /** Completed in 2 moves and no time, within both pars. */
  givenAHexaFitLevelJustCompleted(): this {
    this.show = () => this.hexaFit(['a', [0, 0]], ['b', [0, 1]]);
    return this;
  }

  givenAHexaSortMatchWithAStackOn(cell: Cell, ...runs: Run[]): this {
    this.sortBoard = SortBoardMother.alsoWith(this.sortBoard, cell, runs);
    return this;
  }

  givenAHexaSortMatchOffering(...runs: Run[]): this {
    this.sortOffered = SortBoardMother.stack(runs);
    return this;
  }

  /** A match with one tile on the board, won by making the `goal` tile. */
  givenAHexaMergeMatchWonByMakingThe(goal: number): this {
    this.show = () => {
      const board = MergeBoardMother.alsoWith(MergeBoardMother.empty(), 2, [0, 0]);
      const state = new MergeState(board, 0, { seed: 1, draw: 0 });
      const stats = MatchResultMother.mergeScoring(0);
      const presenter = new MergePresenter(goal);
      return { view: presenter.present(state, stats), summary: presenter.summarize(stats) };
    };
    return this;
  }

  /**
   * A Hexa Lines turn on an empty board: a color1 piece went on `placed` and the line it completed emptied `emptied`.
   */
  givenAHexaLinesPieceWasPlacedAndALineEmptied(
    placed: readonly Cell[],
    emptied: readonly Cell[],
  ): this {
    this.show = () => {
      const factory = new HexaLinesFactory(new FakeRandom([0]), { next: () => 1 });
      const match = factory.createMatch(new GameEventBus());
      const presenter = new LinesPresenter();
      return {
        view: presenter.present(match.state, match.stats),
        summary: presenter.summarize(match.finalStats()),
        film: presenter.frames(match.state, [
          new PiecePlaced(placed.map(coordOf), 'color1'),
          new LinesCleared(1, emptied.map(coordOf)),
        ]),
      };
    };
    return this;
  }

  /**
   * A Hexa Merge turn: the board had these tiles and a slide east moved the tile of `from` to `to`.
   */
  givenAHexaMergeSlideEastThatMovedTheTile(
    tiles: readonly (readonly [value: number, cell: Cell])[],
    from: Cell,
    to: Cell,
  ): this {
    this.show = () => {
      const board = tiles.reduce(
        (soFar, [value, cell]) => MergeBoardMother.alsoWith(soFar, value, cell),
        MergeBoardMother.empty(),
      );
      const before = new MergeState(board, 0, { seed: 1, draw: 0 });
      const stats = MatchResultMother.mergeScoring(0);
      const presenter = new MergePresenter(2048);
      const slid = new TilesSlid(DIRECTIONS.east, [{ from: coordOf(from), to: coordOf(to) }]);
      return {
        view: presenter.present(before, stats),
        summary: presenter.summarize(stats),
        film: presenter.frames(before, [slid]),
      };
    };
    return this;
  }

  /**
   * A Hexa Sort turn on the match described so far: the offered stack went on `placed`, and then its top run of
   * `tokens` tokens moved onto the stack on `to`.
   */
  givenTheOfferedStackWasPlacedAndItsTopRunTransferred(
    placed: Cell,
    to: Cell,
    tokens: number,
  ): this {
    this.show = () =>
      this.hexaSort([
        new StackPlaced(coordOf(placed)),
        new TokensTransferred(coordOf(placed), coordOf(to), tokens),
      ]);
    return this;
  }

  /** As above, and the stack on `to` then had its top run of `cleared` tokens removed. */
  givenTheOfferedStackWasPlacedTransferredAndTheRunRemoved(
    placed: Cell,
    to: Cell,
    tokens: number,
    cleared: number,
  ): this {
    this.show = () =>
      this.hexaSort([
        new StackPlaced(coordOf(placed)),
        new TokensTransferred(coordOf(placed), coordOf(to), tokens),
        new StackCleared(coordOf(to), cleared),
      ]);
    return this;
  }

  whenTheMatchIsShown(): this {
    this.shown = this.show();
    return this;
  }

  /** The slots of the tray in order. */
  thenTheTrayShows(...slots: SlotShown[]): this {
    const tray = this.shown?.view.pieces.map((piece): SlotShown =>
      piece ? (piece.taken ? 'a hollow' : 'a piece') : 'empty',
    );
    expect(tray).toEqual(slots);
    return this;
  }

  thenTheSummaryShowsStars(stars: number): this {
    expect(this.shown?.summary.stars).toBe(stars);
    return this;
  }

  /** The tokens drawn on the cell, from bottom to top. */
  thenTheCellShowsTheTokens(cell: Cell, ...tokens: ('color1' | 'color6')[]): this {
    const shown = this.shown?.view.cells.find(({ coord }) => coord.equals(coordOf(cell)));
    expect(shown?.layers).toEqual(tokens.map((token) => TOKEN_ON_SCREEN[token]));
    return this;
  }

  /** The tray holds one piece, drawn as these tokens from bottom to top. */
  thenTheTrayShowsOneStackOf(...tokens: ('color1' | 'color6')[]): this {
    const layers = this.shown?.view.pieces.map((piece) => piece?.layers);
    expect(layers).toEqual([tokens.map((token) => TOKEN_ON_SCREEN[token])]);
    return this;
  }

  /** The number written on the stack the tray offers. */
  thenTheOfferedStackReads(label: string): this {
    expect(this.shown?.view.pieces.map((piece) => piece?.label)).toEqual([label]);
    return this;
  }

  /** The goal the score panel shows next to the score. */
  thenTheGoalShownIs(goal: string): this {
    const line = this.shown?.view.score.find(({ label }) => label === 'match.goal');
    expect(line?.value).toBe(goal);
    return this;
  }

  /** What travels over the board in each frame of the film, frame by frame. */
  thenTheFilmShowsTravelling(...frames: (readonly Travelling[])[]): this {
    const travelling = (this.shown?.film ?? []).map((frame) =>
      frame.flights.map(({ from, to, label }) => ({
        from: [from.q, from.r],
        ...(to && { to: [to.q, to.r] }),
        reads: label,
      })),
    );
    expect(travelling).toEqual(frames);
    return this;
  }

  /** The text each of these cells shows in the given frame of the film (the first is 1); '' for an empty one. */
  thenTheFrameShowsOnTheCells(
    frame: number,
    ...cells: (readonly [cell: Cell, reads: string])[]
  ): this {
    const shown = this.shown?.film?.[frame - 1]?.cells ?? [];
    const read = cells.map(
      ([cell]) => shown.find(({ coord }) => coord.equals(coordOf(cell)))?.label,
    );
    expect(read).toEqual(cells.map(([, reads]) => reads));
    return this;
  }

  /** The cells drawn as holding something in the given frame of the film (the first is 1). */
  thenTheFrameShowsFilled(frame: number, ...cells: Cell[]): this {
    const filled = (this.shown?.film?.[frame - 1]?.cells ?? [])
      .filter((cell) => cell.raised)
      .map(({ coord }): Cell => [coord.q, coord.r]);
    expect(sorted(filled)).toEqual(sorted(cells));
    return this;
  }

  private hexaFit(...placements: (readonly [piece: string, cell: Cell])[]): Shown {
    const match = new HexaFitFactory(new FakeClock(0)).createMatch(
      new GameEventBus(),
      FitLevelMother.twoPiecesInAFigureOfFive(),
    );
    for (const [piece, cell] of placements) {
      match.submitMove(new PlaceFitPieceMove(piece, coordOf(cell)));
    }
    const presenter = new FitPresenter();
    return {
      view: presenter.present(match.state, match.stats),
      summary: presenter.summarize(match.finalStats()),
    };
  }

  /** The position described so far; with `events`, also the film of the turn they tell of, played on it. */
  private hexaSort(events?: readonly GameEvent[]): Shown {
    const state = new SortState(this.sortBoard, 0, this.sortOffered, { seed: 1, draw: 0 }, 0);
    const stats = MatchResultMother.sort({ completed: false, score: 0 });
    const presenter = new SortPresenter();
    return {
      view: presenter.present(state, stats, SortLevelMother.withGoals()),
      summary: presenter.summarize(stats),
      film: events && presenter.frames(state, events),
    };
  }
}
