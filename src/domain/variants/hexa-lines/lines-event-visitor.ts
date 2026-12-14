import { IGameEventVisitor } from '../../engine/game-event';
import { LinesCleared } from './lines-cleared';
import { PiecePlaced } from './piece-placed';

/** Visitor of the events of Hexa Lines: the ones of every variant plus its own. Every handler is optional. */
export interface ILinesEventVisitor extends IGameEventVisitor {
  piecePlaced?(event: PiecePlaced): void;
  linesCleared?(event: LinesCleared): void;
}
