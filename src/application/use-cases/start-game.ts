import { GameProgress } from '@/domain/progress/game-progress';
import { IUseCase } from '@/application/ports/in/use-case';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { GameState } from '@/domain/engine/game-state';
import { IMatch } from '@/domain/engine/match';
import { IMove } from '@/domain/engine/move';
import { IGameVariantFactory } from '@/domain/engine/variant-factory';
import { LevelDefinition } from '@/domain/levels/level-definition';

export interface StartGameInput<TLevel extends LevelDefinition = LevelDefinition> {
  /** The level chosen in the level selection (from GetLevels); absent in the endless variants. */
  readonly level?: TLevel;
}

/**
 * Starts a match of whichever variant its factory builds. The type parameters are the factory's, so the
 * match comes back typed with that variant's move, state and stats.
 */
export class StartGameUseCase<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
  TStats,
  TProgress extends GameProgress,
  TLevel extends LevelDefinition = LevelDefinition,
> implements IUseCase<StartGameInput<TLevel>, IMatch<TMove, TState, TStats>> {
  constructor(
    private readonly factory: IGameVariantFactory<TCell, TMove, TState, TStats, TProgress, TLevel>,
    private readonly bus: GameEventBus,
  ) {}

  async execute({ level }: StartGameInput<TLevel>): Promise<IMatch<TMove, TState, TStats>> {
    return this.factory.createMatch(this.bus, level);
  }
}
