import { RandomPieceSource } from '../../engine/random-piece-source';
import { IRandom } from '../../engine/random';
import { ISeedSource } from '../../engine/seed-source';
import { BaseVariantFactory } from '../../engine/variant-factory';
import { HexBoard } from '../../hex/hex-board';
import { HexagonShape } from '../../hex/hexagon-shape';
import { EndlessProgress } from '../../progress/endless-progress';
import { HighScoreProgressModel } from '../../progress/high-score-progress-model';
import { HEXA_MERGE } from './hexa-merge-id';
import { DEFAULT_MERGE_CONFIG, MergeConfig } from './merge-config';
import { MergeRules } from './merge-rules';
import { MergeScoring } from './merge-scoring';
import { MergeState } from './merge-state';
import { MergeStats } from './merge-stats';
import { NumberTile } from './number-tile';
import { SlideMove } from './slide-move';
import { TileDrop } from './tile-drop';

/** Abstract Factory of Hexa Merge: the board, tiles and target of its config, one move of undo (MRG-09). */
export class HexaMergeFactory extends BaseVariantFactory<
  NumberTile,
  SlideMove,
  MergeState,
  MergeStats,
  EndlessProgress<MergeStats>
> {
  readonly gameId = HEXA_MERGE;
  protected readonly undoLimit = 1;
  private readonly drop: TileDrop;

  constructor(
    random: IRandom,
    private readonly seeds: ISeedSource,
    private readonly config: MergeConfig = DEFAULT_MERGE_CONFIG,
  ) {
    super();
    const tiles = config.newTiles.map(({ piece, weight }) => ({
      piece: new NumberTile(piece),
      weight,
    }));
    this.drop = new TileDrop(random, new RandomPieceSource(random, tiles));
  }

  protected createRules(): MergeRules {
    return new MergeRules(this.drop, new NumberTile(this.config.target));
  }

  protected createScoring(): MergeScoring {
    return new MergeScoring();
  }

  protected createInitialState(): MergeState {
    const board = HexBoard.empty<NumberTile>(new HexagonShape(this.config.radius));
    let cursor = { seed: this.seeds.next(), draw: 0 };
    for (let i = 0; i < this.config.startingTiles; i++) cursor = this.drop.into(board, cursor);
    return new MergeState(board, 0, cursor);
  }

  createProgressModel(): HighScoreProgressModel<MergeStats> {
    return new HighScoreProgressModel<MergeStats>();
  }
}
