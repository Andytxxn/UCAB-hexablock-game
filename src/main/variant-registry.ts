import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { GameId } from '@/domain/shared/game-id';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { CounterBasedRandom } from '@/infrastructure/system/counter-based-random';
import { MathRandomSeedSource } from '@/infrastructure/system/math-random-seed-source';
import { LinesGestureMapper } from '@/presentation/variants/hexa-lines/lines-gesture-mapper';
import { LinesPresenter } from '@/presentation/variants/hexa-lines/lines-presenter';
import { MergeGestureMapper } from '@/presentation/variants/hexa-merge/merge-gesture-mapper';
import { MergePresenter } from '@/presentation/variants/hexa-merge/merge-presenter';
import { SortGestureMapper } from '@/presentation/variants/hexa-sort/sort-gesture-mapper';
import { SortPresenter } from '@/presentation/variants/hexa-sort/sort-presenter';
import { GameViewModel } from '@/presentation/viewmodel/game-view-model';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/**
 * The games that can be played, by id. It keeps a builder per game, not a module, so every visit to the match
 * screen gets a new one. An id with no builder is a game that is not playable yet.
 */
export class VariantRegistry {
  constructor(private readonly builders: ReadonlyMap<GameId, () => IVariantModule>) {}

  create(gameId: GameId): IVariantModule | undefined {
    return this.builders.get(gameId)?.();
  }
}

/** One bus for every match, so listeners (audio, analytics) subscribe once. */
const bus = new GameEventBus();
const random = new CounterBasedRandom();
const seeds = new MathRandomSeedSource();

/**
 * Composition root of a playable game: the variant's factory, the generic use cases, and its presenter and
 * gesture mapper. The compiler checks here that the four agree on the move, state and stats types.
 */
const buildHexaMerge = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(new HexaMergeFactory(random, seeds), bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    new MergePresenter(),
    new MergeGestureMapper(),
  );

/** No undo (undoLimit 0), so the screen shows no undo or redo button. */
const buildHexaLines = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(new HexaLinesFactory(random, seeds), bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    new LinesPresenter(),
    new LinesGestureMapper(),
  );

/** No undo (undoLimit 0). Played only on a level: the match screen passes the one chosen to `start`. */
const buildHexaSort = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(new HexaSortFactory(random, seeds), bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    new SortPresenter(),
    new SortGestureMapper(),
  );

/** A new playable game is one entry here. */
export const VARIANTS = new VariantRegistry(
  new Map([
    [HEXA_LINES, buildHexaLines],
    [HEXA_SORT, buildHexaSort],
    [HEXA_MERGE, buildHexaMerge],
  ]),
);
