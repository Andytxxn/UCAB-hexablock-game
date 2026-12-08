import { HexCoord } from '@/domain/hex/hex-coord';

/**
 * What the player does on the board, before any variant reads it as a move. The board emits every gesture
 * it detects and each variant's gesture mapper keeps the ones it understands, so a new kind (tap a cell,
 * drag a piece) is a new subclass: the match screen and IVariantModule do not change.
 */
export abstract class Gesture {}

/** A finger or mouse slid across the board. */
export class Swipe extends Gesture {
  constructor(
    /** Radians, counterclockwise from East, with y pointing up (screen y is flipped). */
    readonly angle: number,
    /** Pixels from where it started to where it ended. */
    readonly distance: number,
  ) {
    super();
  }
}

/** A piece was dragged out of slot `slot` of the pieces on offer and let go with its anchor over board cell `origin`. */
export class DropPiece extends Gesture {
  constructor(
    readonly slot: number,
    readonly origin: HexCoord,
  ) {
    super();
  }
}

/** A slot of the pieces on offer was touched and let go without moving. */
export class TapSlot extends Gesture {
  constructor(readonly slot: number) {
    super();
  }
}

/** A board cell was touched and let go without moving. */
export class TapCell extends Gesture {
  constructor(readonly coord: HexCoord) {
    super();
  }
}
