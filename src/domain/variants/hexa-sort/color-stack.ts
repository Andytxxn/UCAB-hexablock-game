/** The colour of one token, as a numbered id (`color1`, `color2`...). The UI decides how it looks. */
export type TokenColor = string;

/** A transfer between two stacks: both stacks after it and how many tokens moved. */
export interface StackTransfer {
  readonly from: ColorStack;
  readonly to: ColorStack;
  readonly moved: number;
}

/**
 * The content of a Hexa Sort cell (SRT-01): coloured tokens from bottom to top. Immutable. Only the top run,
 * the tokens of the top colour in a row, takes part in a transfer (team decision 2026-12-04).
 */
export class ColorStack {
  private constructor(readonly tokens: readonly TokenColor[]) {}

  static of(tokens: readonly TokenColor[]): ColorStack {
    return new ColorStack([...tokens]);
  }

  get top(): TokenColor | undefined {
    return this.tokens[this.tokens.length - 1];
  }

  /** How many tokens of the top colour lie on top in a row. */
  get topRun(): number {
    let run = 0;
    while (run < this.tokens.length && this.tokens[this.tokens.length - 1 - run] === this.top)
      run++;
    return run;
  }

  get size(): number {
    return this.tokens.length;
  }

  get isEmpty(): boolean {
    return this.tokens.length === 0;
  }

  sharesTopWith(other: ColorStack): boolean {
    return !this.isEmpty && this.top === other.top;
  }

  /** This stack once its top run is gone (SRT-04 clears it). */
  withoutTopRun(): ColorStack {
    return new ColorStack(this.tokens.slice(0, this.tokens.length - this.topRun));
  }

  /** Moves this stack's top run onto `to`. */
  transferTopRunTo(to: ColorStack): StackTransfer {
    const moved = this.topRun;
    const run = this.tokens.slice(this.tokens.length - moved);
    return {
      from: this.withoutTopRun(),
      to: new ColorStack([...to.tokens, ...run]),
      moved,
    };
  }
}
