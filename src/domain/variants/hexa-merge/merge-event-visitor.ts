import { IGameEventVisitor } from '../../engine/game-event';
import { TilesMerged } from './tiles-merged';
import { TilesSlid } from './tiles-slid';

/** Visitor of the events of Hexa Merge: the ones of every variant plus its own. Every handler is optional. */
export interface IMergeEventVisitor extends IGameEventVisitor {
  tilesSlid?(event: TilesSlid): void;
  tilesMerged?(event: TilesMerged): void;
}
