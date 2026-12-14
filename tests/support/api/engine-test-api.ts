import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import {
  FakeMove,
  FakeState,
  FakeStats,
  FakeVariantFactory,
  PointsAdded,
} from '@tests/support/doubles/fake-variant';
import { RecordingListener } from '@tests/support/doubles/recording-listener';

/** The fake variant, whose match can start already over when the test says so. */
class FakeVariantFrom extends FakeVariantFactory {
  constructor(
    undoLimit: number,
    private readonly startTotal: number,
    private readonly startsOver: boolean,
    clock: FakeClock,
  ) {
    super(undoLimit, startTotal, clock);
  }

  protected createInitialState(): FakeState {
    return new FakeState(this.startTotal, this.startsOver);
  }
}

/** What a closed match reports. */
export interface FinalResult {
  readonly points: number;
  readonly moves: number;
  readonly elapsedMs: number;
}

/**
 * Testing API of the generic engine: the match cycle, undo and redo, and what a match announces. It plays
 * the fake variant (TST-03): its board is one running total and every move adds points to it, so the board
 * and the score are told apart by starting the board above 0.
 */
export class EngineTestAPI {
  private undoLimit = Infinity;
  private startTotal = 0;
  private startsOver = false;
  private clock = new FakeClock(0);
  private readonly listener = new RecordingListener();
  private match?: IMatch<FakeMove, FakeState, FakeStats>;
  private accepted = false;
  private finalResult?: FakeStats;

  givenTheBoardStartsAt(total: number): this {
    this.startTotal = total;
    return this;
  }

  givenTheMatchStartsWithNoMoveLeft(): this {
    this.startsOver = true;
    return this;
  }

  givenAnUndoLimitOf(moves: number): this {
    this.undoLimit = moves;
    return this;
  }

  givenUnlimitedUndo(): this {
    this.undoLimit = Infinity;
    return this;
  }

  givenNoUndo(): this {
    this.undoLimit = 0;
    return this;
  }

  givenTheMatchLastsMilliseconds(elapsed: number): this {
    this.clock = new FakeClock(0, elapsed);
    return this;
  }

  givenThePlayerHasPlayedMovesWorth(...points: number[]): this {
    for (const p of points) this.play().submitMove(FakeMove.adding(p));
    return this;
  }

  givenTheMatchWas(ending: 'won' | 'lost'): this {
    this.play().submitMove(ending === 'won' ? FakeMove.winning() : FakeMove.losing());
    return this;
  }

  givenThePlayerHasUndone(times = 1): this {
    for (let i = 0; i < times; i++) this.play().undo();
    return this;
  }

  whenTheMatchStarts(): this {
    this.play();
    return this;
  }

  whenThePlayerPlaysAMoveWorth(points: number): this {
    return this.submit(FakeMove.adding(points));
  }

  whenThePlayerPlaysAnInvalidMove(): this {
    return this.submit(FakeMove.invalid());
  }

  whenThePlayerPlaysTheWinningMove(): this {
    return this.submit(FakeMove.winning());
  }

  whenThePlayerPlaysTheLosingMove(): this {
    return this.submit(FakeMove.losing());
  }

  whenThePlayerUndoes(): this {
    this.play().undo();
    return this;
  }

  whenThePlayerRedoes(): this {
    this.play().redo();
    return this;
  }

  whenTheMatchIsClosed(): this {
    this.finalResult = this.play().finalStats();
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

  thenTheBoardShows(total: number): this {
    expect(this.play().state.total).toBe(total);
    return this;
  }

  thenTheScoreIs(points: number): this {
    expect(this.play().stats.points).toBe(points);
    return this;
  }

  thenItAnnouncesPointsAdded(points: number): this {
    expect(this.listener.ofType('pointsAdded')).toEqual([new PointsAdded(points)]);
    return this;
  }

  thenNothingIsAnnounced(): this {
    expect(this.listener.heard).toEqual([]);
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

  thenThereIsNothingToUndo(): this {
    expect(this.play().canUndo()).toBe(false);
    return this;
  }

  thenThereIsNothingToRedo(): this {
    expect(this.play().canRedo()).toBe(false);
    return this;
  }

  thenTheFinalResultIs(result: FinalResult): this {
    expect(this.finalResult).toMatchObject(result);
    return this;
  }

  private submit(move: FakeMove): this {
    this.accepted = this.play().submitMove(move) !== undefined;
    return this;
  }

  /** The match, started the first time it is needed. */
  private play(): IMatch<FakeMove, FakeState, FakeStats> {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      this.match = new FakeVariantFrom(
        this.undoLimit,
        this.startTotal,
        this.startsOver,
        this.clock,
      ).createMatch(bus);
    }
    return this.match;
  }
}
