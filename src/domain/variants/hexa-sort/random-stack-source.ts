import { Draw, IPieceSource, SeededDrawCursor } from '../../pieces/piece-source';
import { IRandom } from '../../pieces/random';
import { ColorStack, TokenColor } from './color-stack';

/** The size limits of a new stack. */
export interface StackShape {
  readonly minHeight: number;
  readonly maxHeight: number;
  /** Most runs of colour in a stack; a one-colour palette always gives one run. */
  readonly maxRuns: number;
}

/**
 * The piece source of Hexa Sort (team decision 2026-12-04): a stack of `minHeight`–`maxHeight` tokens in
 * 1–`maxRuns` runs of the level's colours, never the same colour in two runs in a row. No run reaches
 * `clearAt`: only a transfer clears a run, so a new stack must not hold a full one. A tall stack therefore
 * gets as many runs as its height needs. Every choice is one draw of the seeded generator: the height, the
 * number of runs, each run's colour, then the run each spare token joins among those with room left.
 */
export class RandomStackSource implements IPieceSource<ColorStack, SeededDrawCursor> {
  private readonly longestRun: number;
  private readonly mostRuns: number;

  constructor(
    private readonly random: IRandom,
    private readonly palette: readonly TokenColor[],
    private readonly shape: StackShape,
    clearAt: number,
  ) {
    if (palette.length === 0) throw new RangeError('A stack needs at least one colour');
    this.longestRun = clearAt - 1;
    this.mostRuns = palette.length > 1 ? shape.maxRuns : 1;
    if (shape.maxHeight > this.mostRuns * this.longestRun) {
      throw new RangeError(
        `A stack of ${shape.maxHeight} tokens cannot fit in ${this.mostRuns} runs shorter than ${clearAt}`,
      );
    }
  }

  draw(at: SeededDrawCursor): Draw<ColorStack, SeededDrawCursor> {
    let cursor = at;
    /** A whole number in [0, n), one draw. */
    const pick = (n: number): number => {
      const value = Math.floor(this.random.at(cursor.seed, cursor.draw) * n);
      cursor = { ...cursor, draw: cursor.draw + 1 };
      return value;
    };
    const { minHeight, maxHeight, maxRuns } = this.shape;
    const height = minHeight + pick(maxHeight - minHeight + 1);
    const needed = Math.ceil(height / this.longestRun);
    const runs = Math.min(Math.max(1 + pick(maxRuns), needed), this.mostRuns, height);

    const colors: TokenColor[] = [];
    for (let i = 0; i < runs; i++) {
      const choices = this.palette.filter((c) => c !== colors[i - 1]);
      colors.push(choices[pick(choices.length)]);
    }
    const lengths = colors.map(() => 1);
    for (let spare = height - runs; spare > 0; spare--) {
      const roomy = lengths.flatMap((length, i) => (length < this.longestRun ? [i] : []));
      lengths[roomy[pick(roomy.length)]]++;
    }

    const tokens = colors.flatMap((color, i) => Array<TokenColor>(lengths[i]).fill(color));
    return { piece: ColorStack.of(tokens), next: cursor };
  }
}
