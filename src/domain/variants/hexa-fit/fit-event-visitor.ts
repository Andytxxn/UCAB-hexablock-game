import { IGameEventVisitor } from '../../engine/game-event';
import { FitPiecePlaced } from './fit-piece-placed';
import { FitPieceRemoved } from './fit-piece-removed';
import { FitPieceRotated } from './fit-piece-rotated';

/** Visitor of the events of Hexa Fit: the ones of every variant plus its own. Every handler is optional. */
export interface IFitEventVisitor extends IGameEventVisitor {
  fitPiecePlaced?(event: FitPiecePlaced): void;
  fitPieceRemoved?(event: FitPieceRemoved): void;
  fitPieceRotated?(event: FitPieceRotated): void;
}
