import { LevelDefinition } from '../../levels/level-definition';
import { FitPar } from './fit-scoring';
import { PieceId } from './fit-piece';

/** Axial (q, r) cells, as plain data from the level file. */
type Cells = readonly (readonly [number, number])[];

/**
 * A Hexa Fit level, as its configuration file gives it (FIT-01, FIT-07): the figure to cover, its pieces with
 * their ids, and the par of moves and seconds its stars are measured against (FIT-06). That the pieces cover the
 * figure exactly is checked when the level files are read (phase 5).
 */
export interface FitLevel extends LevelDefinition, FitPar {
  readonly figure: Cells;
  readonly pieces: readonly { readonly id: PieceId; readonly cells: Cells }[];
}
