/**
 * A fake game variant, the test double the engine and the use cases are tested with. It proves the engine
 * depends on no concrete variant.
 *
 * The game: a one-cell board and a running total. Each move adds points to the total and may end the match,
 * announcing it with GameWon or GameLost among its events.
 */
import { IClock } from '@/domain/engine/clock';
import { GameId } from '@/domain/game-id';
import { GameEvent, GameLost, GameWon, IGameEventVisitor } from '@/domain/engine/game-event';
import { IGameRules, Turn } from '@/domain/engine/game-rules';
import { GameState } from '@/domain/engine/game-state';
import { IMove } from '@/domain/engine/move';
import { IScoringPolicy } from '@/domain/engine/scoring-policy';
import { BaseVariantFactory } from '@/domain/engine/variant-factory';
import { IBoardShape } from '@/domain/hex/board-shape';
import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { IProgressModel } from '@/domain/progress/progress-model';

import { FakeClock } from './fake-clock';

export type FakeCell = string;

const onlyCell = HexCoord.of(0, 0);
const oneCellShape: IBoardShape = {
  contains: (c) => c.equals(onlyCell),
  allCoords: () => [onlyCell],
};

export class FakeMove implements IMove {
  private constructor(
    readonly points: number,
    readonly valid: boolean,
    /** The events that end the match with this move; none for a move that keeps it going. */
    readonly endings: readonly GameEvent[],
  ) {}

  static adding(points: number): FakeMove {
    return new FakeMove(points, true, []);
  }

  static winning(points = 0): FakeMove {
    return new FakeMove(points, true, [new GameWon()]);
  }

  static losing(): FakeMove {
    return new FakeMove(0, true, [new GameLost()]);
  }

  static invalid(): FakeMove {
    return new FakeMove(0, false, []);
  }
}

export class FakeState extends GameState<FakeCell> {
  constructor(
    readonly total = 0,
    readonly over = false,
    turn = 0,
    board: HexBoard<FakeCell> = HexBoard.empty(oneCellShape),
  ) {
    super(board, turn);
  }

  copy(): FakeState {
    return new FakeState(this.total, this.over, this.turn, this.board.copy());
  }
}

/** Visitor of the events of the fake variant: the ones of every variant plus its own. */
export interface IFakeEventVisitor extends IGameEventVisitor {
  pointsAdded?(event: PointsAdded): void;
}

export class PointsAdded extends GameEvent {
  constructor(readonly points: number) {
    super();
  }

  accept(visitor: IFakeEventVisitor): void {
    visitor.pointsAdded?.(this);
  }
}

/** Plays every valid move it is given and rejects the invalid ones. */
export class FakeRules implements IGameRules<FakeCell, FakeMove, FakeState> {
  playTurn(state: FakeState, move: FakeMove): Turn<FakeState> | undefined {
    if (!move.valid) return undefined;
    const over = move.endings.length > 0;
    return {
      newState: new FakeState(state.total + move.points, over, state.turn + 1),
      events: [new PointsAdded(move.points), ...move.endings],
    };
  }

  canContinue(state: FakeState): boolean {
    return !state.over;
  }
}

/** Points, moves and time of a fake match. */
export interface FakeStats {
  readonly points: number;
  readonly moves: number;
  readonly startedAt: number;
  readonly elapsedMs: number;
}

/** The points each turn added and one move per turn; the time runs from the first stats to the final ones. */
export class FakeScoring implements IScoringPolicy<FakeStats> {
  constructor(private readonly clock: IClock = new FakeClock(0)) {}

  initialStats(): FakeStats {
    return { points: 0, moves: 0, startedAt: this.clock.now(), elapsedMs: 0 };
  }

  update(stats: FakeStats, events: readonly GameEvent[]): FakeStats {
    let points = stats.points;
    const tally: IFakeEventVisitor = { pointsAdded: (e) => void (points += e.points) };
    events.forEach((e) => e.accept(tally));
    return { ...stats, points, moves: stats.moves + 1 };
  }

  afterRestore(_current: FakeStats, restored: FakeStats): FakeStats {
    return restored;
  }

  final(stats: FakeStats): FakeStats {
    return { ...stats, elapsedMs: this.clock.now() - stats.startedAt };
  }
}

/** Keeps the stats of the match with the most points, like the endless variants keep their high score. */
export class FakeProgressModel implements IProgressModel<EndlessProgress<FakeStats>, FakeStats> {
  empty(gameId: GameId): EndlessProgress<FakeStats> {
    return { gameId };
  }

  record(progress: EndlessProgress<FakeStats>, stats: FakeStats): EndlessProgress<FakeStats> {
    const { best } = progress;
    return best && best.points >= stats.points ? progress : { ...progress, best: stats };
  }

  bestFor(progress: EndlessProgress<FakeStats>): FakeStats | undefined {
    return progress.best;
  }
}

/** The seed comes through the constructor and is the initial total, so a test can see it was used. */
export class FakeVariantFactory extends BaseVariantFactory<
  FakeCell,
  FakeMove,
  FakeState,
  FakeStats,
  EndlessProgress<FakeStats>
> {
  readonly gameId = 'fake-game';

  constructor(
    protected readonly undoLimit = 0,
    private readonly seed = 0,
    private readonly clock: IClock = new FakeClock(0),
  ) {
    super();
  }

  protected createRules(): FakeRules {
    return new FakeRules();
  }

  protected createScoring(): FakeScoring {
    return new FakeScoring(this.clock);
  }

  protected createInitialState(): FakeState {
    return new FakeState(this.seed);
  }

  createProgressModel(): FakeProgressModel {
    return new FakeProgressModel();
  }
}
