import { LevelDefinition } from '../levels/level-definition';
import { GameId } from '../progress/game-id';
import { IProgressModel } from '../progress/progress-model';
import { Seed } from '../shared/seed';
import { UndoLimit } from '../shared/undo-limit';
import { GameEngine } from './game-engine';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';

/**
 * Abstract Factory: one per variant. Its public face is all the application needs, and `createEngine` is
 * the only way to start a match. `level` is absent in the endless variants; a random generator, when the
 * variant needs one, is injected into the concrete factory's constructor, and each match only brings its
 * seed.
 */
export interface IGameVariantFactory<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  readonly gameId: GameId;
  createEngine(
    seed: Seed,
    bus: GameEventBus,
    level?: LevelDefinition,
  ): GameEngine<TCell, TMove, TState>;
  createProgressModel(): IProgressModel;
}

/**
 * Each concrete factory fills in the protected parts of its family (rules, scoring, initial state, undo
 * limit); they are protected so nobody can assemble an engine by hand.
 */
export abstract class BaseVariantFactory<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
> implements IGameVariantFactory<TCell, TMove, TState> {
  abstract readonly gameId: GameId;
  protected abstract readonly undoLimit: UndoLimit;
  protected abstract createRules(level?: LevelDefinition): IGameRules<TCell, TMove, TState>;
  protected abstract createScoring(level?: LevelDefinition): IScoringPolicy<TState>;
  protected abstract createInitialState(seed: Seed, level?: LevelDefinition): TState;
  abstract createProgressModel(): IProgressModel;

  /** Factory Method: assembles the engine the same way for every variant. */
  createEngine(
    seed: Seed,
    bus: GameEventBus,
    level?: LevelDefinition,
  ): GameEngine<TCell, TMove, TState> {
    return new GameEngine(
      this.createInitialState(seed, level),
      this.createRules(level),
      this.createScoring(level),
      bus,
      this.undoLimit,
    );
  }
}
