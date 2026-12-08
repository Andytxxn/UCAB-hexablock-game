import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { GameId } from '@/domain/shared/game-id';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { FitGestureMapper } from '@/presentation/variants/hexa-fit/fit-gesture-mapper';
import { FitPresenter } from '@/presentation/variants/hexa-fit/fit-presenter';
import { LinesGestureMapper } from '@/presentation/variants/hexa-lines/lines-gesture-mapper';
import { LinesPresenter } from '@/presentation/variants/hexa-lines/lines-presenter';
import { MergeGestureMapper } from '@/presentation/variants/hexa-merge/merge-gesture-mapper';
import { MergePresenter } from '@/presentation/variants/hexa-merge/merge-presenter';
import { SortGestureMapper } from '@/presentation/variants/hexa-sort/sort-gesture-mapper';
import { SortPresenter } from '@/presentation/variants/hexa-sort/sort-presenter';
import { GameViewModel } from '@/presentation/viewmodel/game-view-model';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';
import {
  SAVE_FIT_PROGRESS,
  SAVE_LINES_PROGRESS,
  SAVE_MERGE_PROGRESS,
  SAVE_SORT_PROGRESS,
} from './save-progress';
import { FIT_FACTORY, LINES_FACTORY, MERGE_FACTORY, SORT_FACTORY } from './variant-factories';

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

/**
 * Composition root of a playable game: the variant's factory, the generic use cases (saving included, from
 * save-progress.ts), and its presenter and gesture mapper. The compiler checks here that the four agree on the move, state and stats types.
 */
const buildHexaMerge = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(MERGE_FACTORY, bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    SAVE_MERGE_PROGRESS,
    new MergePresenter(),
    new MergeGestureMapper(),
  );

/** No undo (undoLimit 0), so the screen shows no undo or redo button. */
const buildHexaLines = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(LINES_FACTORY, bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    SAVE_LINES_PROGRESS,
    new LinesPresenter(),
    new LinesGestureMapper(),
  );

/** No undo (undoLimit 0). Played only on a level: the match screen passes the one chosen to `start`. */
const buildHexaSort = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(SORT_FACTORY, bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    SAVE_SORT_PROGRESS,
    new SortPresenter(),
    new SortGestureMapper(),
  );

/**
 * Unlimited undo and redo (FIT-05, FUN-08), so the screen shows both buttons when they apply. Played only on a
 * level, like Hexa Sort.
 */
const buildHexaFit = (): IVariantModule =>
  new GameViewModel(
    new StartGameUseCase(FIT_FACTORY, bus),
    new ApplyMoveUseCase(),
    new UndoMoveUseCase(),
    new RedoMoveUseCase(),
    SAVE_FIT_PROGRESS,
    new FitPresenter(),
    new FitGestureMapper(),
  );

/** A new playable game is one entry here. */
export const VARIANTS = new VariantRegistry(
  new Map([
    [HEXA_LINES, buildHexaLines],
    [HEXA_SORT, buildHexaSort],
    [HEXA_FIT, buildHexaFit],
    [HEXA_MERGE, buildHexaMerge],
  ]),
);
