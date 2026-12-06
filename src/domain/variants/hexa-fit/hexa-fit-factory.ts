import { BaseVariantFactory } from '../../engine/variant-factory';
import { FigureShape } from '../../hex/figure-shape';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { Piece } from '../../hex/piece';
import { LevelProgress } from '../../progress/level-progress';
import { LevelProgressModel } from '../../progress/level-progress-model';
import { IClock } from '../../shared/clock';
import { FitLevel } from './fit-level';
import { IFitMove } from './fit-move';
import { FitPiece, PieceId } from './fit-piece';
import { FitRules } from './fit-rules';
import { FitScoring } from './fit-scoring';
import { FitState } from './fit-state';
import { FitStats } from './fit-stats';
import { HEXA_FIT } from './hexa-fit-id';

/**
 * Abstract Factory of Hexa Fit: a level's figure and pieces, unlimited undo and redo (FIT-05, FUN-08), and a
 * clock for the time its stars count (FIT-06).
 */
export class HexaFitFactory extends BaseVariantFactory<
  PieceId,
  IFitMove,
  FitState,
  FitStats,
  LevelProgress<FitStats>,
  FitLevel
> {
  readonly gameId = HEXA_FIT;
  protected readonly undoLimit = Infinity;

  constructor(private readonly clock: IClock) {
    super();
  }

  protected createRules(): FitRules {
    return new FitRules();
  }

  protected createScoring(level?: FitLevel): FitScoring {
    return new FitScoring(this.required(level), this.clock);
  }

  protected createInitialState(level?: FitLevel): FitState {
    const { figure, pieces } = this.required(level);
    const cellsOf = (cells: FitLevel['figure']) => cells.map(([q, r]) => HexCoord.of(q, r));
    return new FitState(
      HexBoard.empty<PieceId>(new FigureShape(cellsOf(figure))),
      0,
      pieces.map(({ id, cells }) => new FitPiece(id, Piece.of(cellsOf(cells)))),
    );
  }

  createProgressModel(): LevelProgressModel<FitStats> {
    return new LevelProgressModel<FitStats>();
  }

  /** Hexa Fit is only played on a level. */
  private required(level?: FitLevel): FitLevel {
    if (!level) throw new RangeError('A Hexa Fit match needs a level');
    return level;
  }
}
