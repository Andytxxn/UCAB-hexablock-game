import { GameEvent } from '../../engine/game-event';
import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { ColorStack } from './color-stack';
import { StackCleared } from './stack-cleared';
import { TokensTransferred } from './tokens-transferred';

/** What a cascade did. */
export interface CascadeResult {
  /** Every transfer and every clear, in the order they happened. */
  readonly events: readonly GameEvent[];
  /** How many top runs it cleared: the goals the move met (SRT-05). */
  readonly cleared: number;
}

/**
 * The resolution rule of Hexa Sort (SRT-03, SRT-04). Starting at the cell just played, two adjacent stacks
 * with the same top colour pass the top run to the one whose top run of that colour is longer; on a tie it
 * goes to the neighbour (team decision 2026-12-04). Both stacks are looked at again, in cascade, until no
 * transfer is left. When a top run reaches `clearAt` only that run is removed; the tokens below stay and the
 * colour they uncover cascades too. It ends because each transfer joins two runs into one and each clear removes
 * one, so the board has one run fewer every time.
 */
export class TransferCascade {
  constructor(private readonly clearAt: number) {}

  /** Runs the cascade on `board` (a copy the caller owns) from `start`. */
  resolve(board: HexBoard<ColorStack>, start: HexCoord): CascadeResult {
    const events: GameEvent[] = [];
    let cleared = 0;
    const pending = [start];
    while (pending.length > 0) {
      const cell = pending.shift()!;
      const pair = this.transferAt(board, cell);
      if (!pair) continue;
      const { from, to, moved } = board.get(pair.from)!.transferTopRunTo(board.get(pair.to)!);
      events.push(new TokensTransferred(pair.from, pair.to, moved));
      board.set(pair.from, from.isEmpty ? undefined : from);
      let receiver = to;
      if (receiver.topRun >= this.clearAt) {
        events.push(new StackCleared(pair.to, receiver.topRun));
        cleared++;
        receiver = receiver.withoutTopRun();
      }
      board.set(pair.to, receiver.isEmpty ? undefined : receiver);
      // Both stacks changed: a new top, or one uncovered by a clear, may match a neighbour.
      pending.unshift(pair.from, pair.to);
    }
    return { events, cleared };
  }

  /** The first transfer the stack on `cell` takes part in, as the cells it goes from and to. */
  private transferAt(
    board: HexBoard<ColorStack>,
    cell: HexCoord,
  ): { from: HexCoord; to: HexCoord } | undefined {
    const stack = board.get(cell);
    if (!stack) return undefined;
    for (const n of board.neighbors(cell)) {
      const other = board.get(n);
      if (other && stack.sharesTopWith(other)) {
        return stack.topRun > other.topRun ? { from: n, to: cell } : { from: cell, to: n };
      }
    }
    return undefined;
  }
}
