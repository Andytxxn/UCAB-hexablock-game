import { HexBoard } from '../hex/hex-board';

/**
 * Common part of every variant's state. Part of the match aggregate, with no identity of its own: rules
 * never change a state they receive, they work on `copy()` (Prototype). No state stores the status or the
 * score: the rules compute the status and the engine holds the score.
 */
export abstract class GameState<TCell> {
  protected constructor(
    readonly board: HexBoard<TCell>,
    /** Moves accepted so far, from 0. */
    readonly turn: number,
  ) {}

  abstract copy(): GameState<TCell>;
}
