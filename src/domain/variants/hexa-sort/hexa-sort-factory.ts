import { IRandom } from '../../engine/random';
import { ISeedSource } from '../../engine/seed-source';
import { BaseVariantFactory } from '../../engine/variant-factory';
import { HexBoard } from '../../hex/hex-board';
import { HexagonShape } from '../../hex/hexagon-shape';
import { LevelProgress } from '../../progress/level-progress';
import { LevelProgressModel } from '../../progress/level-progress-model';
import { ColorStack } from './color-stack';
import { HEXA_SORT } from './hexa-sort-id';
import { PlaceStackMove } from './place-stack-move';
import { RandomStackSource } from './random-stack-source';
import { DEFAULT_SORT_CONFIG, SortConfig } from './sort-config';
import { SortLevel } from './sort-level';
import { SortRules } from './sort-rules';
import { SortScoring } from './sort-scoring';
import { SortState } from './sort-state';
import { SortStats } from './sort-stats';
import { TransferCascade } from './transfer-cascade';

/** Abstract Factory of Hexa Sort: a level's goals and colours on the board of its config, no undo (§1.5). */
export class HexaSortFactory extends BaseVariantFactory<
  ColorStack,
  PlaceStackMove,
  SortState,
  SortStats,
  LevelProgress<SortStats>,
  SortLevel
> {
  readonly gameId = HEXA_SORT;
  protected readonly undoLimit = 0;

  constructor(
    private readonly random: IRandom,
    private readonly seeds: ISeedSource,
    private readonly config: SortConfig = DEFAULT_SORT_CONFIG,
  ) {
    super();
    // A new stack can be one run of maxHeight tokens; at clearAt it would never clear, since only a
    // transfer clears.
    if (config.stacks.maxHeight >= config.clearAt) {
      throw new RangeError('A new stack must be shorter than the run that clears it');
    }
  }

  protected createRules(level?: SortLevel): SortRules {
    const sortLevel = this.required(level);
    return new SortRules(
      this.stacksOf(sortLevel),
      new TransferCascade(this.config.clearAt),
      sortLevel.goals,
    );
  }

  protected createScoring(level?: SortLevel): SortScoring {
    return new SortScoring(this.required(level).number, this.config.points);
  }

  protected createInitialState(level?: SortLevel): SortState {
    const board = HexBoard.empty<ColorStack>(new HexagonShape(this.config.radius));
    const { piece, next } = this.stacksOf(this.required(level)).draw({
      seed: this.seeds.next(),
      draw: 0,
    });
    return new SortState(board, 0, piece, next, 0);
  }

  createProgressModel(): LevelProgressModel<SortStats> {
    return new LevelProgressModel<SortStats>();
  }

  private stacksOf(level: SortLevel): RandomStackSource {
    return new RandomStackSource(this.random, level.colors, this.config.stacks);
  }

  /** Hexa Sort is only played on a level. */
  private required(level?: SortLevel): SortLevel {
    if (!level) throw new RangeError('A Hexa Sort match needs a level');
    return level;
  }
}
