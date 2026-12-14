import { RandomPieceSource, Weighted } from '../../pieces/random-piece-source';
import { IRandom } from '../../pieces/random';
import { ISeedSource } from '../../pieces/seed-source';
import { BaseVariantFactory } from '../../engine/variant-factory';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexagonShape } from '../../hex/hexagon-shape';
import { Piece } from '../../hex/piece';
import { EndlessProgress } from '../../progress/endless-progress';
import { HighScoreProgressModel } from '../../progress/high-score-progress-model';
import { Color } from './color';
import { HEXA_LINES } from './hexa-lines-id';
import { DEFAULT_LINES_CONFIG, LinesConfig } from './lines-config';
import { LinesRules } from './lines-rules';
import { LinesScoring } from './lines-scoring';
import { LinesState } from './lines-state';
import { LinesStats } from './lines-stats';
import { PlacePieceMove } from './place-piece-move';
import { TrayDealer } from './tray-dealer';
import { TrayPiece } from './tray-piece';

/** Abstract Factory of Hexa Lines: the board, tray and catalogue of its config, no undo (§1.5). */
export class HexaLinesFactory extends BaseVariantFactory<
  Color,
  PlacePieceMove,
  LinesState,
  LinesStats,
  EndlessProgress<LinesStats>
> {
  readonly gameId = HEXA_LINES;
  protected readonly undoLimit = 0;
  private readonly dealer: TrayDealer;

  constructor(
    random: IRandom,
    private readonly seeds: ISeedSource,
    private readonly config: LinesConfig = DEFAULT_LINES_CONFIG,
  ) {
    super();
    // The player cannot rotate (LIN-03), so each way a shape faces is a piece of its own.
    const pieces: Weighted<TrayPiece>[] = config.shapes.flatMap(({ cells, color, weight }) => {
      const orientations = Piece.of(cells.map(([q, r]) => HexCoord.of(q, r))).orientations();
      return orientations.map((shape) => ({
        piece: new TrayPiece(shape, color),
        weight: weight / orientations.length,
      }));
    });
    this.dealer = new TrayDealer(new RandomPieceSource(random, pieces), config.traySize);
  }

  protected createRules(): LinesRules {
    return new LinesRules(this.dealer);
  }

  protected createScoring(): LinesScoring {
    return new LinesScoring(this.config.lineBonus, this.config.streakMultiplier);
  }

  protected createInitialState(): LinesState {
    const board = HexBoard.empty<Color>(new HexagonShape(this.config.radius));
    const { tray, next } = this.dealer.deal({ seed: this.seeds.next(), draw: 0 });
    return new LinesState(board, 0, tray, next);
  }

  createProgressModel(): HighScoreProgressModel<LinesStats> {
    return new HighScoreProgressModel<LinesStats>();
  }
}
