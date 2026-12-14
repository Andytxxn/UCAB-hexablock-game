import { HexCoord } from '@/domain/hex/hex-coord';

/** A cell of the board as a test writes it: its axial `[q, r]`. The centre is `[0, 0]`. */
export type Cell = readonly [q: number, r: number];

export const coordOf = ([q, r]: Cell): HexCoord => HexCoord.of(q, r);

/** Cells in one fixed order, so two lists of the same cells compare equal. */
export const sorted = (cells: readonly Cell[]): Cell[] =>
  [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
