/**
 * Where randomness comes from (MRG-08). Pure: the same seed and draw always give the same value, so a
 * variant keeps its seed and draw count in its state, and undo or a saved state rewinds the draws too.
 * The domain declares it; `infrastructure/system/` implements it and the factories receive it.
 */
export interface IRandom {
  /** A value in [0, 1) for the `draw`-th draw (0, 1, 2…) of the match started with `seed`. */
  at(seed: number, draw: number): number;
}
