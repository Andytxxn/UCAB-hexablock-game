import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { IRandom } from '@/domain/pieces/random';
import { Tray } from '@/domain/variants/hexa-lines/tray';
import { HexBoard } from '@/domain/hex/hex-board';
import { Color } from '@/domain/variants/hexa-lines/color';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { LinesCleared } from '@/domain/variants/hexa-lines/lines-cleared';
import { DEFAULT_LINES_CONFIG, LinesConfig } from '@/domain/variants/hexa-lines/lines-config';
import { LinesState } from '@/domain/variants/hexa-lines/lines-state';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { TrayPiece } from '@/domain/variants/hexa-lines/tray-piece';
import { FakeRandom } from '@tests/support/doubles/fake-random';
import { RecordingListener } from '@tests/support/doubles/recording-listener';
import { SeededFakeRandom } from '@tests/support/doubles/seeded-fake-random';

import { Cell, coordOf, sorted } from '../cell';
import { Axis, LinesBoardMother } from '../mothers/lines-board-mother';
import { LinesTrayMother, TrayOffer } from '../mothers/lines-tray-mother';
import { MatchResultMother } from '../mothers/match-result-mother';

type LinesMatch = IMatch<PlacePieceMove, LinesState, LinesStats>;

/** The production factory; when the test describes a position, the match starts from it. */
class HexaLinesFrom extends HexaLinesFactory {
  constructor(
    random: IRandom,
    seed: number,
    config: LinesConfig,
    private readonly start?: LinesState,
  ) {
    super(random, { next: () => seed }, config);
  }

  protected createInitialState(): LinesState {
    return this.start ?? super.createInitialState();
  }
}

/**
 * Testing API of Hexa Lines (LIN-01 to LIN-08). With nothing given the match starts as the game starts
 * it. Once a board or a tray is given, it starts from that position: an empty board of radius 2 and a tray
 * of three single cells unless told otherwise. Every new tray is three single cells, unless a seed is given.
 */
export class HexaLinesTestAPI {
  private board?: HexBoard<Color>;
  private tray?: Tray<TrayPiece>;
  private seed = 1;
  private random: IRandom = new FakeRandom([0]);
  private config = DEFAULT_LINES_CONFIG;
  private readonly listener = new RecordingListener();
  private match?: LinesMatch;
  private accepted = false;
  private dealtSizes: number[] = [];
  private better = false;

  givenAnEmptyBoardOfRadius(radius: number): this {
    this.board = LinesBoardMother.empty(radius);
    return this;
  }

  givenTheseCellsAreFilled(...cells: Cell[]): this {
    this.board = LinesBoardMother.alsoFilling(this.board ?? LinesBoardMother.empty(), cells);
    return this;
  }

  /** The line through the centre on each of these axes is full except for the centre. */
  givenLinesMissOnlyTheCentre(...axes: Axis[]): this {
    this.board = LinesBoardMother.withLinesMissingOnlyTheCentre(axes);
    return this;
  }

  givenThreeLinesMissOnlyTheCentre(): this {
    return this.givenLinesMissOnlyTheCentre('east', 'north-east', 'north-west');
  }

  /** The slots of the tray in order. A bar runs east from the cell it is placed on. */
  givenTheTrayOffers(...offers: TrayOffer[]): this {
    this.tray = LinesTrayMother.offering(offers);
    return this;
  }

  /** The match draws its pieces from this seed, instead of always dealing single cells. */
  givenTheSeed(seed: number): this {
    this.seed = seed;
    this.random = new SeededFakeRandom();
    return this;
  }

  givenAStreakMultiplierOf(streakMultiplier: number): this {
    this.config = { ...this.config, streakMultiplier };
    return this;
  }

  givenThePlayerHasPlacedPiece(slot: number, cell: Cell): this {
    this.play().submitMove(new PlacePieceMove(slot, coordOf(cell)));
    return this;
  }

  whenTheMatchStarts(): this {
    this.play();
    return this;
  }

  whenThePlayerPlacesPiece(slot: number, cell: Cell): this {
    const match = this.play();
    this.listener.clear();
    const turn = match.submitMove(new PlacePieceMove(slot, coordOf(cell)));
    this.accepted = turn !== undefined;
    return this;
  }

  /** Starts this many matches, each from its own seed, and keeps the tray each one deals. */
  whenTraysAreDealtIn(matches: number): this {
    for (let seed = 1; seed <= matches; seed++) {
      const match = new HexaLinesFrom(new SeededFakeRandom(), seed, this.config).createMatch(
        new GameEventBus(),
      );
      this.dealtSizes.push(...match.state.tray.pieces().map((piece) => piece.shape.cells.length));
    }
    return this;
  }

  whenAMatchScoringIsComparedWithAnother(score: number, other: number): this {
    this.better = MatchResultMother.linesScoring(score).isBetterThan(
      MatchResultMother.linesScoring(other),
    );
    return this;
  }

  thenTheMoveIsAccepted(): this {
    expect(this.accepted).toBe(true);
    return this;
  }

  thenTheMoveIsRejected(): this {
    expect(this.accepted).toBe(false);
    return this;
  }

  thenTheBoardIsEmpty(): this {
    return this.thenTheFilledCellsAre();
  }

  thenTheBoardHasCells(cells: number): this {
    expect([...this.play().state.board.coords()]).toHaveLength(cells);
    return this;
  }

  thenTheFilledCellsAre(...cells: Cell[]): this {
    const { board } = this.play().state;
    const filled = [...board.coords()].filter((c) => !board.isEmpty(c)).map((c) => [c.q, c.r]);
    expect(sorted(filled as unknown as Cell[])).toEqual(sorted(cells));
    return this;
  }

  /** How many pieces the tray still offers. */
  thenTheTrayOffers(pieces: number): this {
    expect(this.play().state.tray.pieces()).toHaveLength(pieces);
    return this;
  }

  /** The slots of the tray in order. A used slot is one whose single cell was placed. */
  thenTheTrayShows(...offers: TrayOffer[]): this {
    expect(this.play().state.tray.slots()).toEqual(LinesTrayMother.offering(offers).slots());
    return this;
  }

  thenTheTrayIsTheOneOfAnotherMatchFromTheSameSeed(): this {
    expect(this.play().state.tray).toEqual(this.newMatch(new GameEventBus()).state.tray);
    return this;
  }

  thenEveryPieceDealtHasBetween(fewest: number, most: number): this {
    expect(this.dealtSizes.length).toBeGreaterThan(0);
    expect(Math.min(...this.dealtSizes)).toBeGreaterThanOrEqual(fewest);
    expect(Math.max(...this.dealtSizes)).toBeLessThanOrEqual(most);
    return this;
  }

  thenLinesClearedAre(lines: number): this {
    expect(this.listener.ofType('linesCleared').map((cleared) => cleared.lines)).toEqual([lines]);
    return this;
  }

  /** The piece the move announced as placed: its colour and the cells it covers. */
  thenThePieceAnnouncedIs(color: string, ...cells: Cell[]): this {
    const announced = this.listener
      .ofType('piecePlaced')
      .map((placed) => [placed.color, sorted(placed.cells.map(({ q, r }): Cell => [q, r]))]);
    expect(announced).toEqual([[color, sorted(cells)]]);
    return this;
  }

  /** How many cells the move announced as emptied, each counted once. */
  thenTheCellsAnnouncedAsEmptiedAre(cells: number): this {
    const emptied = this.listener.ofType('linesCleared').flatMap((cleared) => cleared.cells);
    expect(emptied).toHaveLength(cells);
    expect(new Set(emptied.map((cell) => cell.key)).size).toBe(cells);
    return this;
  }

  thenNoLineIsCleared(): this {
    expect(this.listener.ofType('linesCleared')).toEqual([]);
    return this;
  }

  thenTheMatchIsLost(): this {
    expect(this.listener.ofType('gameLost')).toHaveLength(1);
    return this;
  }

  thenTheMatchGoesOn(): this {
    expect([...this.listener.ofType('gameLost'), ...this.listener.ofType('gameWon')]).toEqual([]);
    return this;
  }

  thenThereIsNothingToUndo(): this {
    expect(this.play().canUndo()).toBe(false);
    return this;
  }

  thenTheScoreIs(score: number): this {
    expect(this.play().stats.score).toBe(score);
    return this;
  }

  thenTheMatchIs(verdict: 'better' | 'not better'): this {
    expect(this.better ? 'better' : 'not better').toBe(verdict);
    return this;
  }

  /** The match, started the first time it is needed. */
  private play(): LinesMatch {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      this.match = this.newMatch(bus);
    }
    return this.match;
  }

  private newMatch(bus: GameEventBus): LinesMatch {
    const start =
      this.board || this.tray
        ? new LinesState(
            this.board ?? LinesBoardMother.empty(),
            0,
            this.tray ?? LinesTrayMother.ofThreeSingles(),
            { seed: this.seed, draw: 0 },
          )
        : undefined;
    return new HexaLinesFrom(this.random, this.seed, this.config, start).createMatch(bus);
  }
}
