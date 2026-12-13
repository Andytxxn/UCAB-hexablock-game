import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { HexDirection } from '../../hex/hex-direction';
import { IMergeEventVisitor } from './merge-event-visitor';

/** One tile of a slide: the cell it left and the cell it reached. Two tiles that merge reach the same cell. */
export interface TileSlide {
  readonly from: HexCoord;
  readonly to: HexCoord;
}

/**
 * A slide towards `direction` moved the tiles (MRG-02), whether or not any merged. `slides` holds every tile
 * that changed cell, so whoever shows the match can draw each one travelling; a tile that stayed is not in it.
 */
export class TilesSlid extends GameEvent {
  constructor(
    readonly direction: HexDirection,
    readonly slides: readonly TileSlide[],
  ) {
    super();
  }

  accept(visitor: IMergeEventVisitor): void {
    visitor.tilesSlid?.(this);
  }
}
