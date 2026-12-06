import { HexCoord } from '../../hex/hex-coord';
import { LevelBuilder } from '../../levels/level-builder';
import { FitLevel } from './fit-level';
import { PieceId } from './fit-piece';
import { HEXA_FIT } from './hexa-fit-id';

type Cells = FitLevel['figure'];

/**
 * Builds a Hexa Fit level, checking FIT-01: the figure and every piece are one connected group of distinct
 * cells, the piece ids are distinct, the pieces' area equals the figure's, and the par is reachable (at least
 * one move per piece, some time). That the pieces can really cover the figure is checked by the level tests.
 */
export class FitLevelBuilder extends LevelBuilder<FitLevel> {
  private figureCells: Cells = [];
  private readonly pieces: { readonly id: PieceId; readonly cells: Cells }[] = [];
  private parMoves = 0;
  private parSeconds = 0;

  figure(cells: Cells): this {
    this.figureCells = cells;
    return this;
  }

  piece(id: PieceId, cells: Cells): this {
    this.pieces.push({ id, cells });
    return this;
  }

  par(moves: number, seconds: number): this {
    this.parMoves = moves;
    this.parSeconds = seconds;
    return this;
  }

  build(): FitLevel {
    const definition = this.definition(HEXA_FIT);
    this.checkGroup('the figure', this.figureCells);
    if (this.pieces.length === 0) this.reject('it has no pieces');
    for (const { id, cells } of this.pieces) this.checkGroup(`piece "${id}"`, cells);
    if (new Set(this.pieces.map((p) => p.id)).size !== this.pieces.length) {
      this.reject('two pieces share an id');
    }
    const area = this.pieces.reduce((sum, p) => sum + p.cells.length, 0);
    if (area !== this.figureCells.length) {
      this.reject(`the pieces cover ${area} cells but the figure has ${this.figureCells.length}`);
    }
    if (!Number.isInteger(this.parMoves) || this.parMoves < this.pieces.length) {
      this.reject('the par needs at least one move per piece');
    }
    if (!(this.parSeconds > 0)) this.reject('the par needs some time');
    return {
      ...definition,
      figure: this.figureCells,
      pieces: [...this.pieces],
      parMoves: this.parMoves,
      parSeconds: this.parSeconds,
    };
  }

  /** `cells` must be distinct, at least one, and one group of neighbours. */
  private checkGroup(what: string, cells: Cells): void {
    const coords = cells.map(([q, r]) => HexCoord.of(q, r));
    const keys = new Set(coords.map((c) => c.key));
    if (coords.length === 0) this.reject(`${what} has no cells`);
    if (keys.size !== coords.length) this.reject(`${what} repeats a cell`);
    // Walk the neighbours from the first cell; a group reaches every cell.
    const reached = new Set([coords[0].key]);
    const pending = [coords[0]];
    while (pending.length > 0) {
      for (const n of pending.pop()!.neighbors()) {
        if (keys.has(n.key) && !reached.has(n.key)) {
          reached.add(n.key);
          pending.push(n);
        }
      }
    }
    if (reached.size !== keys.size) this.reject(`${what} is not one connected group`);
  }
}
