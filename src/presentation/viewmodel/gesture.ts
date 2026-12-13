import { HexCoord } from '@/domain/hex/hex-coord';

/**
 * What the player does on the board, before any variant reads it as a move. The board emits every gesture
 * it detects and each variant's gesture mapper keeps the ones it understands, so a new kind (tap a cell,
 * drag a piece) is a new subclass and a new handler of the visitor: the match screen and IVariantModule do not change.
 */
export abstract class Gesture {
  /** Double dispatch: what the visitor's handler for this gesture gives, or `undefined` when it has none. */
  abstract accept<T>(visitor: IGestureVisitor<T>): T | undefined;
}

/**
 * Visitor of the gestures: a gesture mapper writes one handler per gesture its variant reads, and each gesture
 * calls its own. Every handler is optional, so a gesture a variant does not use is no move.
 */
export interface IGestureVisitor<T> {
  swipe?(gesture: Swipe): T;
  dropPiece?(gesture: DropPiece): T;
  tapSlot?(gesture: TapSlot): T;
  tapCell?(gesture: TapCell): T;
}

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

  accept<T>(visitor: IGestureVisitor<T>): T | undefined {
    return visitor.swipe?.(this);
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

  accept<T>(visitor: IGestureVisitor<T>): T | undefined {
    return visitor.dropPiece?.(this);
  }
}

/** A slot of the pieces on offer was touched and let go without moving. */
export class TapSlot extends Gesture {
  constructor(readonly slot: number) {
    super();
  }

  accept<T>(visitor: IGestureVisitor<T>): T | undefined {
    return visitor.tapSlot?.(this);
  }
}

/** A board cell was touched and let go without moving. */
export class TapCell extends Gesture {
  constructor(readonly coord: HexCoord) {
    super();
  }

  accept<T>(visitor: IGestureVisitor<T>): T | undefined {
    return visitor.tapCell?.(this);
  }
}
