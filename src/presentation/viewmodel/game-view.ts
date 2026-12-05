import { HexCoord } from '@/domain/hex/hex-coord';

/** One cell as the board draws it: where it is, the text on it and its fill colour. */
export interface CellView {
  readonly coord: HexCoord;
  /** Empty for an empty cell. */
  readonly label: string;
  readonly color: string;
}

/** One line of the score panel: an i18n key and its value, already formatted. */
export interface ScoreLine {
  readonly label: string;
  readonly value: string;
}

/**
 * What the match screen shows, as plain data that knows no variant. Each variant's presenter builds it from
 * its state and stats. `cells` holds every cell of the board, the empty ones too, so the renderer draws the
 * shape without knowing it.
 */
export interface GameView {
  readonly cells: readonly CellView[];
  readonly score: readonly ScoreLine[];
}
