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
 * Abstract Factory: one per variant, producing the family of objects that fit together for that game.
 * `level` is absent in the endless variants. A random generator, when the variant needs one, is injected
 * into the concrete factory's constructor; each match only brings its seed.
 */
export interface IGameVariantFactory<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  readonly gameId: GameId;
  readonly undoLimit: UndoLimit;
  createRules(level?: LevelDefinition): IGameRules<TCell, TMove, TState>;
  createScoring(level?: LevelDefinition): IScoringPolicy<TState>;
  createInitialState(seed: Seed, level?: LevelDefinition): TState;
  createProgressModel(): IProgressModel;
  createEngine(
    seed: Seed,
    bus: GameEventBus,
    level?: LevelDefinition,
  ): GameEngine<TCell, TMove, TState>;
}

export abstract class BaseVariantFactory<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
> implements IGameVariantFactory<TCell, TMove, TState> {
  abstract readonly gameId: GameId;
  abstract readonly undoLimit: UndoLimit;
  abstract createRules(level?: LevelDefinition): IGameRules<TCell, TMove, TState>;
  abstract createScoring(level?: LevelDefinition): IScoringPolicy<TState>;
  abstract createInitialState(seed: Seed, level?: LevelDefinition): TState;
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
    );
  }
}
