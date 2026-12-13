import { GameEvent, IGameEventVisitor } from '../../engine/game-event';
import { IScoringPolicy } from '../../engine/scoring-policy';
import { LevelState } from '../../progress/level-state';
import { IClock } from '../../engine/clock';
import { FitStats } from './fit-stats';

/** The par of a level: the moves and seconds that earn a star each (FIT-06). */
export interface FitPar {
  readonly number: number;
  readonly parMoves: number;
  readonly parSeconds: number;
}

/**
 * The score of Hexa Fit (FIT-06, team decision 2026-12-05). Every accepted turn is one move, and an undone
 * one still counts (team decision 2026-12-10). Completing the level is 1 star, plus 1 within `parMoves` and 1
 * within `parSeconds`. The score is `1000 × stars + 500 × max(0, 1 − moves / (2 × parMoves)) + 499 × max(0, 1 −
 * seconds / (2 × parSeconds))`, rounded: the two bonuses add up to less than 1000, so more stars always score
 * more. A level not completed scores 0. The match's start is read once, when the scoring of a match is made.
 */
export class FitScoring implements IScoringPolicy<FitStats> {
  private readonly startedAt: number;

  constructor(
    private readonly par: FitPar,
    private readonly clock: IClock,
  ) {
    this.startedAt = clock.now();
  }

  initialStats(): FitStats {
    return new FitStats(this.par.number, LevelState.Unlocked, 0, 0, 0, 0);
  }

  update(stats: FitStats, events: readonly GameEvent[]): FitStats {
    const moves = stats.moves + 1;
    const turn = { won: false };
    const watch: IGameEventVisitor = { gameWon: () => void (turn.won = true) };
    events.forEach((e) => e.accept(watch));
    if (!turn.won) {
      return new FitStats(stats.number, stats.state, 0, moves, stats.seconds, 0);
    }
    const seconds = this.elapsedSeconds();
    const { parMoves, parSeconds } = this.par;
    const stars = 1 + (moves <= parMoves ? 1 : 0) + (seconds <= parSeconds ? 1 : 0);
    const score = Math.round(
      1000 * stars +
        500 * Math.max(0, 1 - moves / (2 * parMoves)) +
        499 * Math.max(0, 1 - seconds / (2 * parSeconds)),
    );
    return new FitStats(stats.number, LevelState.Completed, stars, moves, seconds, score);
  }

  /** Undo and redo are no moves, and they take none off the count. */
  afterRestore(current: FitStats): FitStats {
    return current;
  }

  /** A completed match keeps its stats; an unfinished one gets the time spent and still scores 0. */
  final(stats: FitStats): FitStats {
    if (stats.state === LevelState.Completed) return stats;
    return new FitStats(stats.number, stats.state, 0, stats.moves, this.elapsedSeconds(), 0);
  }

  private elapsedSeconds(): number {
    return (this.clock.now() - this.startedAt) / 1000;
  }
}
