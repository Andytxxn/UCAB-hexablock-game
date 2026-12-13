import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { IRandom } from '@/domain/pieces/random';
import { HexBoard } from '@/domain/hex/hex-board';
import { Difficulty } from '@/domain/levels/difficulty';
import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { LevelState } from '@/domain/progress/level-state';
import { ColorStack } from '@/domain/variants/hexa-sort/color-stack';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { DEFAULT_SORT_CONFIG, SortConfig } from '@/domain/variants/hexa-sort/sort-config';
import { SortLevelBuilder } from '@/domain/variants/hexa-sort/sort-level-builder';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { FakeRandom } from '@tests/support/doubles/fake-random';
import { StackCleared } from '@/domain/variants/hexa-sort/stack-cleared';
import { TokensTransferred } from '@/domain/variants/hexa-sort/tokens-transferred';
import { RecordingListener } from '@tests/support/doubles/recording-listener';
import { SeededFakeRandom } from '@tests/support/doubles/seeded-fake-random';

import { Cell, coordOf } from '../cell';
import { MatchResultMother, SortResult } from '../mothers/match-result-mother';
import { Run, SortBoardMother } from '../mothers/sort-board-mother';
import { SortLevelMother } from '../mothers/sort-level-mother';

type SortMatch = IMatch<PlaceStackMove, SortState, SortStats>;

/** A rule of a level that a level file can break. */
export type SortLevelFlaw =
  'the_number_is_below_1' | 'it_has_no_goals' | 'it_has_no_colours' | 'a_colour_repeats';

/** How each flaw is put into the valid level of the Mother, and what the rejection must say. */
const FLAWS: Record<SortLevelFlaw, { add(level: SortLevelBuilder): void; rejection: RegExp }> = {
  the_number_is_below_1: {
    add: (level) => level.level('sort-0', 0, Difficulty.Easy),
    rejection: /number must be 1 or more/,
  },
  it_has_no_goals: { add: (level) => level.goals(0), rejection: /needs 1 goal or more/ },
  it_has_no_colours: { add: (level) => level.colors([]), rejection: /at least one colour/ },
  a_colour_repeats: {
    add: (level) => level.colors(['color1', 'color1']),
    rejection: /a colour is repeated/,
  },
};

/** The production factory; when the test describes a position, the match starts from it. */
class HexaSortFrom extends HexaSortFactory {
  constructor(
    random: IRandom,
    seed: number,
    config: SortConfig,
    private readonly start?: SortState,
  ) {
    super(random, { next: () => seed }, config);
  }

  protected createInitialState(level?: SortLevel): SortState {
    return this.start ?? super.createInitialState(level);
  }
}

/**
 * Testing API of Hexa Sort (SRT-01 to SRT-06). The level is of color1 and color6 stacks and 2 goals unless told.
 * With no stack given the match starts as the game starts it; once a stack is given, it starts from that
 * position, offering two color1 tokens unless told. Every new stack is two color1 tokens, unless a seed is given.
 * A stack is written as its runs from bottom to top: `[2, 'color6'], [8, 'color1']`.
 */
export class HexaSortTestAPI {
  private level?: SortLevel = SortLevelMother.withGoals(2);
  private board?: HexBoard<ColorStack>;
  private offered?: ColorStack;
  private seed = 1;
  private random: IRandom = new FakeRandom([0]);
  private config = DEFAULT_SORT_CONFIG;
  private readonly listener = new RecordingListener();
  private match?: SortMatch;
  private accepted = false;
  private error?: unknown;
  private dealtTopRuns: number[] = [];
  private better = false;

  givenNoLevel(): this {
    this.level = undefined;
    return this;
  }

  givenTheLevelHasGoals(goals: number): this {
    this.level = SortLevelMother.withGoals(goals);
    return this;
  }

  givenAStackOn(cell: Cell, ...runs: Run[]): this {
    this.board = SortBoardMother.alsoWith(this.board ?? SortBoardMother.empty(), cell, runs);
    return this;
  }

  givenEveryCellButTheCentreHoldsAStack(): this {
    this.board = SortBoardMother.fullExceptTheCentre();
    return this;
  }

  givenTheOfferedStackIs(...runs: Run[]): this {
    this.offered = SortBoardMother.stack(runs);
    return this;
  }

  /** The match draws its stacks from this seed, instead of always offering two color1 tokens. */
  givenTheSeed(seed: number): this {
    this.seed = seed;
    this.random = new SeededFakeRandom();
    return this;
  }

  /** How many tokens a new stack has, instead of the 2 to 6 of the game. */
  givenNewStacksHaveBetween(minHeight: number, maxHeight: number): this {
    this.config = { ...this.config, stacks: { ...this.config.stacks, minHeight, maxHeight } };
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

  whenThePlayerPlacesTheStackOn(cell: Cell): this {
    const match = this.play();
    this.listener.clear();
    this.accepted = match.submitMove(new PlaceStackMove(coordOf(cell))) !== undefined;
    return this;
  }

  /** Starts this many matches, each from its own seed, and keeps the stack each one offers. */
  whenStacksAreDealtIn(matches: number): this {
    for (let seed = 1; seed <= matches; seed++) {
      const match = new HexaSortFrom(new SeededFakeRandom(), seed, this.config).createMatch(
        new GameEventBus(),
        this.level,
      );
      this.dealtTopRuns.push(match.state.offered.topRun);
    }
    return this;
  }

  /** Builds the valid level of the Mother with this one flaw in it. */
  whenALevelIsDefinedWhere(flaw: SortLevelFlaw): this {
    const level = SortLevelMother.builder();
    FLAWS[flaw].add(level);
    try {
      level.build();
    } catch (error) {
      this.error = error;
    }
    return this;
  }

  whenAResultIsComparedWithAnother(result: SortResult, other: SortResult): this {
    this.better = MatchResultMother.sort(result).isBetterThan(MatchResultMother.sort(other));
    return this;
  }

  thenTheMatchRefusesToStart(): this {
    expect(this.error).toBeInstanceOf(RangeError);
    return this;
  }

  thenTheLevelIsRejectedFor(flaw: SortLevelFlaw): this {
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

  thenTheBoardIsEmpty(): this {
    const { board } = this.play().state;
    expect([...board.coords()].filter((c) => !board.isEmpty(c))).toEqual([]);
    return this;
  }

  thenTheBoardHasCells(cells: number): this {
    expect([...this.play().state.board.coords()]).toHaveLength(cells);
    return this;
  }

  thenTheStackOnIs(cell: Cell, ...runs: Run[]): this {
    expect(this.play().state.board.get(coordOf(cell))).toEqual(SortBoardMother.stack(runs));
    return this;
  }

  thenTheCellIsEmpty(cell: Cell): this {
    expect(this.play().state.board.get(coordOf(cell))).toBeUndefined();
    return this;
  }

  thenTheOfferedStackIs(...runs: Run[]): this {
    expect(this.play().state.offered).toEqual(SortBoardMother.stack(runs));
    return this;
  }

  thenTheOfferedStackOnlyHasTokensOf(...colors: string[]): this {
    const { tokens } = this.play().state.offered;
    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens.filter((token) => !colors.includes(token))).toEqual([]);
    return this;
  }

  thenTheOfferedStackIsTheOneOfAnotherMatchFromTheSameSeed(): this {
    expect(this.play().state.offered).toEqual(this.newMatch(new GameEventBus()).state.offered);
    return this;
  }

  /** No stack dealt already holds this many tokens of one colour on top. */
  thenEveryStackDealtHasOnTopFewerThan(tokens: number): this {
    expect(this.dealtTopRuns.length).toBeGreaterThan(0);
    expect(Math.max(...this.dealtTopRuns)).toBeLessThan(tokens);
    return this;
  }

  /** Every transfer the move announced, in the order they happened: the cells it went from and to, and its tokens. */
  thenTheTransfersAnnouncedAre(
    ...transfers: (readonly [from: Cell, to: Cell, tokens: number])[]
  ): this {
    const announced = this.listener
      .ofType('tokensTransferred')
      .map(({ from, to, tokens }) => [from.key, to.key, tokens]);
    expect(announced).toEqual(
      transfers.map(([from, to, tokens]) => [coordOf(from).key, coordOf(to).key, tokens]),
    );
    return this;
  }

  /** Every top run the move announced as removed: its cell and its tokens. */
  thenTheRunsAnnouncedAsRemovedAre(...runs: (readonly [cell: Cell, tokens: number])[]): this {
    const announced = this.listener
      .ofType('stackCleared')
      .map(({ cell, tokens }) => [cell.key, tokens]);
    expect(announced).toEqual(runs.map(([cell, tokens]) => [coordOf(cell).key, tokens]));
    return this;
  }

  thenTheGoalsMetAre(goals: number): this {
    expect(this.play().state.goalsMet).toBe(goals);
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

  thenThereIsNothingToUndo(): this {
    expect(this.play().canUndo()).toBe(false);
    return this;
  }

  thenTheScoreIs(score: number): this {
    expect(this.play().stats.score).toBe(score);
    return this;
  }

  thenTheLevelIsCompleted(): this {
    expect(this.play().stats.state).toBe(LevelState.Completed);
    return this;
  }

  thenTheResultIs(verdict: 'better' | 'not better'): this {
    expect(this.better ? 'better' : 'not better').toBe(verdict);
    return this;
  }

  /** The match, started the first time it is needed. */
  private play(): SortMatch {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      this.match = this.newMatch(bus);
    }
    return this.match;
  }

  private newMatch(bus: GameEventBus): SortMatch {
    const start =
      this.board || this.offered
        ? new SortState(
            this.board ?? SortBoardMother.empty(),
            0,
            this.offered ?? SortBoardMother.stack([[2, 'color1']]),
            { seed: this.seed, draw: 0 },
            0,
          )
        : undefined;
    return new HexaSortFrom(this.random, this.seed, this.config, start).createMatch(
      bus,
      this.level,
    );
  }
}
