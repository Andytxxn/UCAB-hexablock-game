import { LevelDefinition } from '../levels/level-definition';
import { GameId } from '../shared/game-id';
import { IProgressModel } from '../progress/progress-model';
import { GameEngine } from './game-engine';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { IMove } from './move';
import { IMatch } from './match';
import { IScoringPolicy } from './scoring-policy';
import { UndoableMatch } from './undoable-match';
import { IUndoable } from './undoable';

/**
 * A new match: `match` is what the application plays, and `undo` is the same match seen as undoable, or
 * null when the variant has no undo. When it is not null, both are the same UndoableMatch, so every move
 * goes through the undo history.
 */
export interface NewMatch<TMove extends IMove, TState, TStats> {
  readonly match: IMatch<TMove, TState, TStats>;
  readonly undo: IUndoable | null;
}

/**
 * Abstract Factory: one per variant. Its public face is all the application needs, and `createMatch` is
 * the only way to start a match. `level` is absent in the endless variants. Randomness is not part of it:
 * a variant that draws at random (Hexa Lines, Hexa Merge) receives its seeded generator in its concrete
 * factory's constructor (MRG-08), so the variants without randomness carry no seed.
 */
export interface IGameVariantFactory<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress,
> {
  readonly gameId: GameId;
  createMatch(bus: GameEventBus, level?: LevelDefinition): NewMatch<TMove, TState, TStats>;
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
  TProgress,
> implements IGameVariantFactory<TCell, TMove, TState, TStats, TProgress> {
  abstract readonly gameId: GameId;
  /** Moves the player can undo: 0 none, n bounded, Infinity unlimited. */
  protected abstract readonly undoLimit: number;
  protected abstract createRules(level?: LevelDefinition): IGameRules<TCell, TMove, TState>;
  protected abstract createScoring(level?: LevelDefinition): IScoringPolicy<TState, TStats>;
  protected abstract createInitialState(level?: LevelDefinition): TState;
  abstract createProgressModel(): IProgressModel<TProgress, TStats>;

  /**
   * Factory Method: assembles the match the same way for every variant, and wraps it in the undo
   * decorator when the variant's undo limit allows undo. That is configuration, not a check on the variant.
   */
  createMatch(bus: GameEventBus, level?: LevelDefinition): NewMatch<TMove, TState, TStats> {
    const engine = new GameEngine(
      this.createInitialState(level),
      this.createRules(level),
      this.createScoring(level),
      bus,
    );
    if (this.undoLimit > 0) {
      const undoable = new UndoableMatch(engine, this.undoLimit);
      return { match: undoable, undo: undoable };
    }
    return { match: engine, undo: null };
  }
}
