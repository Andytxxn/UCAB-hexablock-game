/**
 * A fake game variant, the test double the engine and the use cases are tested with. It proves the engine
 * depends on no concrete variant.
 *
 * The game: a one-cell board and a running total. Each move adds points to the total and may end the match.
 */
import { IGameRules } from '@/domain/engine/game-rules';
import { GameEvent } from '@/domain/engine/game-event';
import { GameState } from '@/domain/engine/game-state';
import { IMove } from '@/domain/engine/move';
import { IScoringPolicy } from '@/domain/engine/scoring-policy';
import {
  AcceptedTurn,
  RejectedTurn,
  RejectionReason,
  TurnResult,
} from '@/domain/engine/turn-result';
import { IBoardShape } from '@/domain/hex/board-shape';
import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { ElapsedTime } from '@/domain/shared/elapsed-time';
import { FinalScore } from '@/domain/shared/final-score';
import { Stars } from '@/domain/shared/stars';
import { GameStatus } from '@/domain/shared/game-status';
import { Points, Score } from '@/domain/shared/score';
import { TurnNumber } from '@/domain/shared/turn-number';
import { BaseVariantFactory } from '@/domain/engine/variant-factory';
import { GameResult } from '@/domain/progress/game-result';
import { toGameId } from '@/domain/progress/game-id';
import { PlayerProgress } from '@/domain/progress/player-progress';
import { IProgressModel } from '@/domain/progress/progress-model';
import { Seed } from '@/domain/shared/seed';
import { UndoLimit } from '@/domain/shared/undo-limit';

export type FakeCell = string;

const onlyCell = HexCoord.of(0, 0);
const oneCellShape: IBoardShape = {
  contains: (c) => c.equals(onlyCell),
  allCoords: () => [onlyCell],
};

export class FakeMove implements IMove {
  private constructor(
    readonly points: number,
    readonly outcome: GameStatus,
    readonly valid: boolean,
  ) {}

  static adding(points: number): FakeMove {
    return new FakeMove(points, GameStatus.playing, true);
  }

  static winning(points = 0): FakeMove {
    return new FakeMove(points, GameStatus.won, true);
  }

  static losing(): FakeMove {
    return new FakeMove(0, GameStatus.lost, true);
  }

  static invalid(): FakeMove {
    return new FakeMove(0, GameStatus.playing, false);
  }
}

/** Unlike a real state, it stores its outcome: it is the only way a fake rule can recompute the status. */
export class FakeState extends GameState<FakeCell> {
  constructor(
    readonly total = 0,
    readonly outcome: GameStatus = GameStatus.playing,
    turn: TurnNumber = TurnNumber.first,
    board: HexBoard<FakeCell> = HexBoard.empty(oneCellShape),
  ) {
    super(board, turn);
  }

  copy(): FakeState {
    return new FakeState(this.total, this.outcome, this.turn, this.board.copy());
  }
}

export class PointsAdded extends GameEvent {
  constructor(readonly points: number) {
    super();
  }
}

export class FakeRules implements IGameRules<FakeCell, FakeMove, FakeState> {
  isValid(_state: FakeState, move: FakeMove): boolean {
    return move.valid;
  }

  playTurn(state: FakeState, move: FakeMove): TurnResult<FakeState> {
    if (!this.isValid(state, move)) {
      return new RejectedTurn(RejectionReason.invalidMove);
    }
    const next = new FakeState(state.total + move.points, move.outcome, state.turn.next());
    return new AcceptedTurn(next, [new PointsAdded(move.points)], move.outcome);
  }

  status(state: FakeState): GameStatus {
    return state.outcome;
  }
}

/** Keeps the best score as the high score, like the endless variants. */
export class FakeProgressModel implements IProgressModel {
  record(progress: PlayerProgress, result: GameResult): PlayerProgress {
    return PlayerProgress.create({
      gameId: progress.gameId,
      highScore: Math.max(progress.highScore, result.finalScore.score.value),
      records: progress.records,
    });
  }
}

/** The initial total is the seed, so a test can see which seed the match started from. */
export class FakeVariantFactory extends BaseVariantFactory<FakeCell, FakeMove, FakeState> {
  readonly gameId = toGameId('fake-game');

  constructor(protected readonly undoLimit: UndoLimit = UndoLimit.none) {
    super();
  }

  protected createRules(): FakeRules {
    return new FakeRules();
  }

  protected createScoring(): FakeScoring {
    return new FakeScoring();
  }

  protected createInitialState(seed: Seed): FakeState {
    return new FakeState(seed.value);
  }

  createProgressModel(): FakeProgressModel {
    return new FakeProgressModel();
  }
}

/** One point per unit added. Three stars when the match took a minute or less, one otherwise. */
export class FakeScoring implements IScoringPolicy<FakeState> {
  points(before: FakeState, after: FakeState): Points {
    return Points.of(after.total - before.total);
  }

  finalScore(_end: FakeState, score: Score, elapsed: ElapsedTime): FinalScore {
    return FinalScore.of(score, Stars.of(elapsed.millis <= 60_000 ? 3 : 1));
  }
}
