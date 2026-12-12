import { HexCoord } from '@/domain/hex/hex-coord';

/** One cell as the board draws it: where it is, the text on it and its fill colour. */
export interface CellView {
  readonly coord: HexCoord;
  /** Empty for an empty cell. */
  readonly label: string;
  readonly color: string;
  /** Whether the cell holds something and is drawn in relief; a cell with `layers` already has its own volume. */
  readonly raised?: boolean;
  /**
   * Colours from the bottom of the cell to its top, for a cell that holds several things (a stack of tokens):
   * drawn as a stack of tokens, one per entry, instead of `color`. Absent for a cell of one colour.
   */
  readonly layers?: readonly string[];
}

/** One line of the score panel: an i18n key and its value, already formatted. */
export interface ScoreLine {
  readonly label: string;
  readonly value: string;
}

/**
 * How far the player is towards the level's target, as the match screen's bar shows it: an i18n key and two
 * counts, the bar reading `current/target`.
 */
export interface ProgressView {
  readonly label: string;
  readonly current: number;
  readonly target: number;
}

/**
 * A piece on offer, as the tray draws it: its cells relative to its anchor, which is (0, 0), and its fill
 * colour. A game where pieces turn shows the way each one faces now.
 */
export interface PieceView {
  readonly cells: readonly HexCoord[];
  readonly color: string;
  /** The text on each of its cells, as in CellView; absent for a piece with none. */
  readonly label?: string;
  /**
   * The piece left its slot but still belongs to it (it is on the board and can come back): the tray draws only
   * the hollow it left, which cannot be dragged or tapped.
   */
  readonly taken?: boolean;
  /** As in CellView: every cell of the piece drawn as a stack of these tokens, bottom to top, instead of `color`. */
  readonly layers?: readonly string[];
}

/**
 * Something that travels over the board while a frame lasts, drawn as a cell would be: from one cell to another,
 * or, with no `to`, out of the board from where it is.
 */
export interface Flight extends Omit<CellView, 'coord'> {
  readonly from: HexCoord;
  /** Absent for what leaves the board. */
  readonly to?: HexCoord;
  /** How many tokens lie under it where it starts and where it lands, when it travels between stacks. */
  readonly fromHeight?: number;
  readonly toHeight?: number;
}

/**
 * One step of the film of a turn: how the board looks while the step lasts, without what is travelling, and
 * what travels over it. Every flight of a frame happens at the same time.
 */
export interface Frame {
  readonly cells: readonly CellView[];
  readonly flights: readonly Flight[];
}

/**
 * What the match screen shows, as plain data that knows no variant. Each variant's presenter builds it from
 * its state and stats. `cells` holds every cell of the board, the empty ones too, so the renderer draws the
 * shape without knowing it. `pieces` holds the pieces on offer, one per slot.
 */
export interface GameView {
  readonly cells: readonly CellView[];
  readonly score: readonly ScoreLine[];
  /**
   * One entry per slot: `undefined` for a slot whose piece is gone for good, so the others keep their place under
   * the player's finger. Empty for a game without pieces.
   */
  readonly pieces: readonly (PieceView | undefined)[];
  /** A bar towards the level's target; absent in a game or match that has none. */
  readonly progress?: ProgressView;
  /**
   * The film of the turn that led to this view, played frame after frame before `cells` shows. Absent when the
   * view shows at once: a match just started, an undo, or a variant with no film.
   */
  readonly frames?: readonly Frame[];
}
