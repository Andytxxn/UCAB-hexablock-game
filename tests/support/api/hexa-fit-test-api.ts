import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { Difficulty } from '@/domain/levels/difficulty';
import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { LevelState } from '@/domain/progress/level-state';
import { FitLevelBuilder } from '@/domain/variants/hexa-fit/fit-level-builder';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';
import { IFitMove } from '@/domain/variants/hexa-fit/fit-move';
import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { RemoveFitPieceMove } from '@/domain/variants/hexa-fit/remove-fit-piece-move';
import { RotateFitPieceMove } from '@/domain/variants/hexa-fit/rotate-fit-piece-move';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { RecordingListener } from '@tests/support/doubles/recording-listener';

import { Cell, coordOf, sorted } from '../cell';
import { FitLevelMother } from '../mothers/fit-level-mother';
import { FitResult, MatchResultMother } from '../mothers/match-result-mother';

type FitMatch = IMatch<IFitMove, FitState, FitStats>;

/** A rule of a level that a level file can break (FIT-01). */
export type FitLevelFlaw =
  | 'the_number_is_below_1'
  | 'the_figure_repeats_a_cell'
  | 'the_figure_is_in_two_parts'
  | 'the_pieces_cover_less_than_the_figure'
  | 'two_pieces_share_an_id'
  | 'a_piece_is_in_two_parts'
  | 'the_par_is_fewer_moves_than_pieces'
  | 'the_par_has_no_time';

/** How each flaw is put into the valid level of the Mother, and what the rejection must say. */
// prettier-ignore
const FLAWS: Record<FitLevelFlaw, { add(level: FitLevelBuilder): void; rejection: RegExp }> = {
  the_number_is_below_1: {
    add: (level) => level.level('fit-0', 0, Difficulty.Easy),
    rejection: /number must be 1 or more/,
  },
  the_figure_repeats_a_cell: {
    add: (level) => level.figure([[0, 0], [1, 0], [0, 1], [1, 1], [1, 1]]),
    rejection: /the figure repeats a cell/,
  },
  the_figure_is_in_two_parts: {
    add: (level) => level.figure([[0, 0], [1, 0], [0, 1], [1, 1], [4, 4]]),
    rejection: /the figure is not one connected group/,
  },
  the_pieces_cover_less_than_the_figure: {
    add: (level) => level.figure([[0, 0], [1, 0], [0, 1], [1, 1], [1, 2], [0, 2]]),
    rejection: /the pieces cover 5 cells but the figure has 6/,
  },
  two_pieces_share_an_id: {
    add: (level) => level.piece('a', [[0, 0]]),
    rejection: /two pieces share an id/,
  },
  a_piece_is_in_two_parts: {
    add: (level) => level.piece('c', [[0, 0], [2, 0]]),
    rejection: /piece "c" is not one connected group/,
  },
  the_par_is_fewer_moves_than_pieces: {
    add: (level) => level.par(1, 60),
    rejection: /at least one move per piece/,
  },
  the_par_has_no_time: {
    add: (level) => level.par(2, 0),
    rejection: /the par needs some time/,
  },
};

/**
 * Testing API of Hexa Fit (FIT-01 to FIT-06). Unless told otherwise the match is level 1 of
 * `FitLevelMother`: a figure of 5 cells, piece `a` (a bar of 2, fits on [0, 0]) and piece `b` (a bent piece
 * of 3, fits on [0, 1]), with a par of 2 moves and 60 seconds.
 */
export class HexaFitTestAPI {
  private level?: FitLevel = FitLevelMother.twoPiecesInAFigureOfFive();
  private clock = new FakeClock(0);
  private readonly listener = new RecordingListener();
  private match?: FitMatch;
  private accepted = false;
  private error?: unknown;
  private finalResult?: FitStats;
  private better = false;

  givenNoLevel(): this {
    this.level = undefined;
    return this;
  }

  /** A figure whose only piece, `a`, fits on [0, 0] only after two rotations. */
  givenALevelWhoseOnlyPieceMustBeTurnedTwice(): this {
    this.level = FitLevelMother.oneBarThatMustBeTurnedTwice();
    return this;
  }

  /** The seconds between the start of the match and its end. Give it before any move. */
  givenTheMatchTakesSeconds(seconds: number): this {
    this.clock = new FakeClock(0, seconds * 1000);
    return this;
  }

  givenThePlayerHasPlaced(piece: string, cell: Cell): this {
    this.play().submitMove(new PlaceFitPieceMove(piece, coordOf(cell)));
    return this;
  }

  givenThePlayerHasRemoved(piece: string): this {
    this.play().submitMove(new RemoveFitPieceMove(piece));
    return this;
  }

  givenThePlayerHasRotated(piece: string, times = 1): this {
    for (let i = 0; i < times; i++) this.play().submitMove(new RotateFitPieceMove(piece));
    return this;
  }

  /** Two moves each time, which leave the figure as it was. */
  givenThePlayerHasPlacedAndRemoved(piece: string, cell: Cell, times = 1): this {
    for (let i = 0; i < times; i++) {
      this.givenThePlayerHasPlaced(piece, cell).givenThePlayerHasRemoved(piece);
    }
    return this;
  }

  givenThePlayerHasUndone(times = 1): this {
    for (let i = 0; i < times; i++) this.play().undo();
    return this;
  }

  whenTheMatchStarts(): this {
    try {
      this.play();
    } catch (error) {
      this.error = error;
    }
    return this;
  }

  whenThePlayerPlaces(piece: string, cell: Cell): this {
    return this.submit(new PlaceFitPieceMove(piece, coordOf(cell)));
  }

  whenThePlayerRemoves(piece: string): this {
    return this.submit(new RemoveFitPieceMove(piece));
  }

  whenThePlayerRotates(piece: string): this {
    return this.submit(new RotateFitPieceMove(piece));
  }

  whenThePlayerUndoes(): this {
    this.play().undo();
    return this;
  }

  whenThePlayerRedoes(): this {
    this.play().redo();
    return this;
  }

  whenThePlayerLeavesTheMatch(): this {
    this.finalResult = this.play().finalStats();
    return this;
  }

  /** Builds the valid level of the Mother with this one flaw in it. */
  whenALevelIsDefinedWhere(flaw: FitLevelFlaw): this {
    const level = FitLevelMother.builderOfTwoPiecesInAFigureOfFive();
    FLAWS[flaw].add(level);
    try {
      level.build();
    } catch (error) {
      this.error = error;
    }
    return this;
  }

  whenAResultIsComparedWithAnother(result: FitResult, other: FitResult): this {
    this.better = MatchResultMother.fit(result).isBetterThan(MatchResultMother.fit(other));
    return this;
  }

  thenTheMatchRefusesToStart(): this {
    expect(this.error).toBeInstanceOf(RangeError);
    return this;
  }

  thenTheLevelIsRejectedFor(flaw: FitLevelFlaw): this {
    expect(this.error).toBeInstanceOf(InvalidLevelError);
    expect((this.error as Error).message).toMatch(FLAWS[flaw].rejection);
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

  thenTheFigureIsEmpty(): this {
    const { board } = this.play().state;
    expect([...board.coords()].filter((c) => !board.isEmpty(c))).toEqual([]);
    return this;
  }

  thenThePiecesOnOfferAre(...pieces: string[]): this {
    const offered = this.play()
      .state.offered()
      .map((piece) => piece.id);
    expect(offered).toEqual(pieces);
    return this;
  }

  /** The cells of the figure the piece lies on. */
  thenPieceCovers(piece: string, ...cells: Cell[]): this {
    const { board } = this.play().state;
    const covered = [...board.coords()]
      .filter((c) => board.get(c) === piece)
      .map((c) => [c.q, c.r]);
    expect(sorted(covered as unknown as Cell[])).toEqual(sorted(cells));
    return this;
  }

  /** The cells of the piece as it faces now, counted from its first cell. */
  thenTheShapeOfPieceIs(piece: string, ...cells: Cell[]): this {
    const shape = this.play().state.pieces.find((p) => p.id === piece)?.shape.cells ?? [];
    expect(sorted(shape.map((c) => [c.q, c.r] as const))).toEqual(sorted(cells));
    return this;
  }

  thenTheMatchIsWon(): this {
    expect(this.listener.ofType('gameWon')).toHaveLength(1);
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

  thenTheMovesAre(moves: number): this {
    expect(this.result().moves).toBe(moves);
    return this;
  }

  thenTheScoreIs(score: number): this {
    expect(this.result().score).toBe(score);
    return this;
  }

  thenTheStarsAre(stars: number): this {
    expect(this.result().stars).toBe(stars);
    return this;
  }

  thenTheSecondsPlayedAre(seconds: number): this {
    expect(this.result().seconds).toBe(seconds);
    return this;
  }

  thenTheLevelIsCompleted(): this {
    expect(this.result().state).toBe(LevelState.Completed);
    return this;
  }

  thenTheLevelIsNotCompleted(): this {
    expect(this.result().state).toBe(LevelState.Unlocked);
    return this;
  }

  thenTheResultIs(verdict: 'better' | 'not better'): this {
    expect(this.better ? 'better' : 'not better').toBe(verdict);
    return this;
  }

  /** What the match measures: its final result once the player left it, its running stats until then. */
  private result(): FitStats {
    return this.finalResult ?? this.play().stats;
  }

  private submit(move: IFitMove): this {
    const match = this.play();
    this.listener.clear();
    this.accepted = match.submitMove(move) !== undefined;
    return this;
  }

  /** The match, started the first time it is needed. */
  private play(): FitMatch {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      this.match = new HexaFitFactory(this.clock).createMatch(bus, this.level);
    }
    return this.match;
  }
}
