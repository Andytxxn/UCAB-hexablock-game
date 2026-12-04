import { RandomPieceSource } from '../../engine/random-piece-source';
import { IRandom } from '../../engine/random';
import { ISeedSource } from '../../engine/seed-source';
import { BaseVariantFactory } from '../../engine/variant-factory';
import { HexBoard } from '../../hex/hex-board';
import { HexagonShape } from '../../hex/hexagon-shape';
import { EndlessProgress } from '../../progress/endless-progress';
import { HighScoreProgressModel } from '../../progress/high-score-progress-model';
import { MergeRules } from './merge-rules';
import { MergeScoring } from './merge-scoring';
import { MergeState } from './merge-state';
import { MergeStats } from './merge-stats';
import { NumberTile } from './number-tile';
import { SlideMove } from './slide-move';
import { TileDrop } from './tile-drop';

// Team decisions 2026-12-03 (README, "Hexa Merge"): reach 2048 to win; a new tile is a 2 three times in four.
const TARGET = new NumberTile(2048);
const NEW_TILES = [
  { piece: new NumberTile(2), weight: 3 },
  { piece: new NumberTile(4), weight: 1 },
];
const RADIUS = 2;
const STARTING_TILES = 2;

/** Abstract Factory of Hexa Merge: radius-2 board, two starting tiles, one move of undo (MRG-09). */
export class HexaMergeFactory extends BaseVariantFactory<
  NumberTile,
  SlideMove,
  MergeState,
  MergeStats,
  EndlessProgress<MergeStats>
> {
  readonly gameId = 'hexa-merge';
  protected readonly undoLimit = 1;
  private readonly drop: TileDrop;

  constructor(
    random: IRandom,
    private readonly seeds: ISeedSource,
  ) {
    super();
    this.drop = new TileDrop(random, new RandomPieceSource(random, NEW_TILES));
  }

  protected createRules(): MergeRules {
    return new MergeRules(this.drop, TARGET);
  }

  protected createScoring(): MergeScoring {
    return new MergeScoring();
  }

  protected createInitialState(): MergeState {
    const board = HexBoard.empty<NumberTile>(new HexagonShape(RADIUS));
    let cursor = { seed: this.seeds.next(), draw: 0 };
    for (let i = 0; i < STARTING_TILES; i++) cursor = this.drop.into(board, cursor);
    return new MergeState(board, 0, cursor);
  }

  createProgressModel(): HighScoreProgressModel<MergeStats> {
    return new HighScoreProgressModel<MergeStats>();
  }
}
