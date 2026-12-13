import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { IRandom } from '@/domain/pieces/random';
import { HexBoard } from '@/domain/hex/hex-board';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { DEFAULT_MERGE_CONFIG, MergeConfig } from '@/domain/variants/hexa-merge/merge-config';
import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { NumberTile } from '@/domain/variants/hexa-merge/number-tile';
import { SlideMove } from '@/domain/variants/hexa-merge/slide-move';
import { TilesSlid } from '@/domain/variants/hexa-merge/tiles-slid';
import { FakeRandom } from '@tests/support/doubles/fake-random';
import { RecordingListener } from '@tests/support/doubles/recording-listener';
import { SeededFakeRandom } from '@tests/support/doubles/seeded-fake-random';

import { Cell, coordOf } from '../cell';
import { Direction, DIRECTIONS } from '../direction';
import { MatchResultMother } from '../mothers/match-result-mother';
import { MergeBoardMother } from '../mothers/merge-board-mother';

type MergeMatch = IMatch<SlideMove, MergeState, MergeStats>;

/** The production factory; when the test describes a board, the match starts from it. */
class HexaMergeFrom extends HexaMergeFactory {
  constructor(
    random: IRandom,
    seed: number,
    config: MergeConfig,
    private readonly start?: MergeState,
  ) {
    super(random, { next: () => seed }, config);
  }

  protected createInitialState(): MergeState {
    return this.start ?? super.createInitialState();
  }
}

/**
 * Testing API of Hexa Merge (MRG-01 to MRG-09). With no tile given the match starts as the game starts it;
 * once a tile is given, it starts from the board of radius 2 the test describes. Every new tile is a 2 on
 * the first empty cell, unless the draws or a seed are given.
 */
export class HexaMergeTestAPI {
  private board?: HexBoard<NumberTile>;
  private seed = 1;
  private random: IRandom = new FakeRandom([0]);
  private config = DEFAULT_MERGE_CONFIG;
  private readonly slides: Direction[] = [];
  private readonly listener = new RecordingListener();
  private match?: MergeMatch;
  private accepted = false;
  private better = false;

  givenATile(value: number, cell: Cell): this {
    this.board = MergeBoardMother.alsoWith(this.board ?? MergeBoardMother.empty(), value, cell);
    return this;
  }

  /** A small full-but-one board: sliding east merges nothing and the new tile leaves no move. */
  givenABoardOneSlideEastFromHavingNoMoveLeft(): this {
    this.board = MergeBoardMother.oneSlideEastFromNoMoveLeft();
    return this;
  }

  /** The match draws its tiles from this seed, instead of always dropping a 2 on the first empty cell. */
  givenTheSeed(seed: number): this {
    this.seed = seed;
    this.random = new SeededFakeRandom();
    return this;
  }

  /** Every draw of the match gives this value, between 0 and 1. */
  givenEveryDrawIs(value: number): this {
    this.random = new FakeRandom([value]);
    return this;
  }

  givenTheTargetTileIs(target: number): this {
    this.config = { ...this.config, target };
    return this;
  }

  givenThePlayerHasSlid(...directions: Direction[]): this {
    for (const direction of directions) this.slide(this.play(), direction);
    return this;
  }

  givenThePlayerHasUndone(): this {
    this.play().undo();
    return this;
  }

  whenTheMatchStarts(): this {
    this.play();
    return this;
  }

  whenThePlayerSlides(direction: Direction): this {
    const match = this.play();
    this.listener.clear();
    this.accepted = this.slide(match, direction);
    return this;
  }

  whenThePlayerUndoes(): this {
    this.play().undo();
    return this;
  }

  whenAMatchScoringIsComparedWithAnother(score: number, other: number): this {
    this.better = MatchResultMother.mergeScoring(score).isBetterThan(
      MatchResultMother.mergeScoring(other),
    );
    return this;
  }

  thenTheSlideIsAccepted(): this {
    expect(this.accepted).toBe(true);
    return this;
  }

  thenTheSlideIsRejected(): this {
    expect(this.accepted).toBe(false);
    return this;
  }

  thenTheBoardHasCells(cells: number): this {
    expect([...this.play().state.board.coords()]).toHaveLength(cells);
    return this;
  }

  thenATileIsAt(value: number, cell: Cell): this {
    expect(this.play().state.board.get(coordOf(cell))?.value).toBe(value);
    return this;
  }

  thenTheCellIsEmpty(cell: Cell): this {
    expect(this.play().state.board.get(coordOf(cell))).toBeUndefined();
    return this;
  }

  /** The values of every tile on the board, in any order. */
  thenTheTilesAre(...values: number[]): this {
    const { board } = this.play().state;
    const onBoard = [...board.coords()].flatMap((c) => board.get(c)?.value ?? []);
    expect(onBoard.sort((a, b) => a - b)).toEqual([...values].sort((a, b) => a - b));
    return this;
  }

  /** Every tile the slide announced as moved, as the cell it left and the cell it reached, in any order. */
  thenTheTilesAnnouncedWentFromTo(...moves: (readonly [from: Cell, to: Cell])[]): this {
    const announced = this.listener
      .ofType('tilesSlid')
      .flatMap(({ slides }) => slides.map(({ from, to }) => [from.key, to.key]));
    const expected = moves.map(([from, to]) => [coordOf(from).key, coordOf(to).key]);
    expect(announced.sort()).toEqual(expected.sort());
    return this;
  }

  thenAnotherMatchWithTheSameSeedAndSlidesShowsTheSameBoard(): this {
    const other = this.newMatch(new GameEventBus());
    for (const direction of this.slides) other.submitMove(new SlideMove(DIRECTIONS[direction]));
    expect(this.play().state.board).toEqual(other.state.board);
    return this;
  }

  thenTheMatchIsWon(): this {
    expect(this.listener.ofType('gameWon')).toHaveLength(1);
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

  thenTheScoreIs(score: number): this {
    expect(this.play().stats.score).toBe(score);
    return this;
  }

  thenTheMatchIs(verdict: 'better' | 'not better'): this {
    expect(this.better ? 'better' : 'not better').toBe(verdict);
    return this;
  }

  /** Plays the slide and remembers it; true when the match accepted it. */
  private slide(match: MergeMatch, direction: Direction): boolean {
    this.slides.push(direction);
    return match.submitMove(new SlideMove(DIRECTIONS[direction])) !== undefined;
  }

  /** The match, started the first time it is needed. */
  private play(): MergeMatch {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      this.match = this.newMatch(bus);
    }
    return this.match;
  }

  private newMatch(bus: GameEventBus): MergeMatch {
    const start = this.board
      ? new MergeState(this.board, 0, { seed: this.seed, draw: 0 })
      : undefined;
    return new HexaMergeFrom(this.random, this.seed, this.config, start).createMatch(bus);
  }
}
