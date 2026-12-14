import { LevelDefinition } from '@/domain/levels/level-definition';

import { GameView } from './game-view';
import { Gesture } from './gesture';
import { MatchOutcome } from './match-outcome';
import { MatchSummary } from './match-summary';

/**
 * A match of one game, as the match screen sees it. It has no type parameters: gestures go in, plain views
 * come out, so every variant looks the same to the screen and the screen has no variant check.
 */
export interface IVariantModule {
  /** Starts a new match, also to play again. `level` is absent in the endless games. */
  start(level?: LevelDefinition): Promise<void>;
  /** A gesture that is no move, or a move the rules reject, leaves the match as it is. */
  play(gesture: Gesture): Promise<void>;
  undo(): Promise<void>;
  redo(): Promise<void>;
  canUndo(): boolean;
  canRedo(): boolean;
  /** `undefined` before the first `start()`. */
  view(): GameView | undefined;
  outcome(): MatchOutcome;
  /** The saved result of the match once it is over; `undefined` while playing, or if saving failed. */
  summary(): MatchSummary | undefined;
  /**
   * Saves a match without a level that is still being played and has had a move since the last `start()`,
   * so leaving it keeps its score. Otherwise it does nothing. Safe to call more than once: the progress keeps
   * the best result. A failed save is ignored, as at the end of a match.
   */
  saveUnfinished(): Promise<void>;
}
