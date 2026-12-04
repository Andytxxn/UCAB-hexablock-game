import { Draw, IPieceSource, SeededDrawCursor } from '../../engine/piece-source';
import { IRandom } from '../../engine/random';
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
 * 1–`maxRuns` runs of the level's colours, never the same colour in two runs in a row. Every choice is one
 * draw of the seeded generator: the height, the number of runs, each run's colour, then the run each spare
 * token joins (every run has at least one).
 */
export class RandomStackSource implements IPieceSource<ColorStack, SeededDrawCursor> {
  constructor(
    private readonly random: IRandom,
    private readonly palette: readonly TokenColor[],
    private readonly shape: StackShape,
  ) {
    if (palette.length === 0) throw new RangeError('A stack needs at least one colour');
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
    const most = Math.min(height, this.palette.length > 1 ? maxRuns : 1);
    const runs = Math.min(1 + pick(maxRuns), most);

    const colors: TokenColor[] = [];
    for (let i = 0; i < runs; i++) {
      const choices = this.palette.filter((c) => c !== colors[i - 1]);
      colors.push(choices[pick(choices.length)]);
    }
    const lengths = colors.map(() => 1);
    for (let spare = height - runs; spare > 0; spare--) lengths[pick(runs)]++;

    const tokens = colors.flatMap((color, i) => Array<TokenColor>(lengths[i]).fill(color));
    return { piece: ColorStack.of(tokens), next: cursor };
  }
}
