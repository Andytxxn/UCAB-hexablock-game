import { LevelDefinition } from '../levels/level-definition';
import { GameId } from '../shared/game-id';
import { GameProgress } from '../progress/game-progress';
import { IProgressModel } from '../progress/progress-model';
import { GameEngine } from './game-engine';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { IMove } from './move';
import { IMatch } from './match';
import { IScoringPolicy } from './scoring-policy';
import { UndoableMatch } from './undo/undoable-match';

/**
 * Abstract Factory: one per variant. Its public face is all the application needs, and `createMatch` is
 * the only way to start a match. `level` is absent in the endless variants. `TLevel` is the level a variant
 * reads (Hexa Sort's goals and colours), bounded by `LevelDefinition` so the application can list and order
 * the levels of any variant. Randomness is not part of it: a variant that draws at random (Hexa Lines, Hexa Merge) receives `IRandom` in its concrete factory's
 * constructor and keeps the seed and draw count in its state (MRG-08), so the others carry no seed.
 */
export interface IGameVariantFactory<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
  TLevel extends LevelDefinition = LevelDefinition,
> {
  readonly gameId: GameId;
  createMatch(bus: GameEventBus, level?: TLevel): IMatch<TMove, TState, TStats>;
  createProgressModel(): IProgressModel<TProgress, TStats>;
}

/**
 * Each concrete factory fills in the protected parts of its family (rules, scoring, initial state, undo
 * limit); they are protected so nobody can assemble a match by hand.
 */
export abstract class BaseVariantFactory<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
  TLevel extends LevelDefinition = LevelDefinition,
> implements IGameVariantFactory<TCell, TMove, TState, TStats, TProgress, TLevel> {
  abstract readonly gameId: GameId;
  /** Moves the player can undo: 0 none, n bounded, Infinity unlimited. */
  protected abstract readonly undoLimit: number;
  protected abstract createRules(level?: TLevel): IGameRules<TCell, TMove, TState>;
  protected abstract createScoring(level?: TLevel): IScoringPolicy<TStats>;
  protected abstract createInitialState(level?: TLevel): TState;
  abstract createProgressModel(): IProgressModel<TProgress, TStats>;

  /**
   * Factory Method: assembles the match the same way for every variant: the engine wrapped in the undo
   * decorator with the variant's undo limit.
   */
  createMatch(bus: GameEventBus, level?: TLevel): IMatch<TMove, TState, TStats> {
    const engine = new GameEngine(
      this.createInitialState(level),
      this.createRules(level),
      this.createScoring(level),
      bus,
    );
    return new UndoableMatch(engine, this.undoLimit);
  }
}
