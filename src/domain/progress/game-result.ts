import { LevelDefinition } from '../levels/level-definition';
import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { InvalidValueError } from '../shared/invalid-value-error';
import { GameId } from '../shared/game-id';

export interface GameResultProps {
  readonly gameId: GameId;
  readonly outcome: GameStatus;
  readonly finalScore: FinalScore;
  /** Absent in the endless variants (Hexa Lines, Hexa Merge). */
  readonly level?: LevelDefinition;
}

/** How a finished match ended. What the progress model records. */
export class GameResult {
  private constructor(
    readonly gameId: GameId,
    readonly outcome: GameStatus,
    readonly finalScore: FinalScore,
    readonly level: LevelDefinition | null,
  ) {}

  static of(props: GameResultProps): GameResult {
    if (props.outcome === GameStatus.Playing) {
      throw new InvalidValueError('A game result needs a finished match');
    }
    return new GameResult(props.gameId, props.outcome, props.finalScore, props.level ?? null);
  }
}
