import { GameEvent } from '@/domain/engine/game-event';
import { HexCoord } from '@/domain/hex/hex-coord';
import { ColorStack } from '@/domain/variants/hexa-sort/color-stack';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { StackCleared } from '@/domain/variants/hexa-sort/stack-cleared';
import { StackPlaced } from '@/domain/variants/hexa-sort/stack-placed';
import { TokensTransferred } from '@/domain/variants/hexa-sort/tokens-transferred';
import { COLORS } from '@/presentation/theme/colors';
import { tokenColor } from '@/presentation/theme/token-colors';
import { CellView, Frame, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/**
 * A stack as layers bottom to top (SRT-01): only its top run moves, so every token must show, and its label is
 * the length of that run, the tokens a placement would move.
 */
const stackLook = (stack: ColorStack) => ({
  label: String(stack.topRun),
  color: tokenColor(stack.top ?? ''),
  layers: stack.tokens.map(tokenColor),
});

/** The top run of `stack` on its own, as it looks while it travels. */
const topRunLook = (stack: ColorStack) =>
  stackLook(ColorStack.of(stack.tokens.slice(stack.size - stack.topRun)));

const cellOf = (coord: HexCoord, stack: ColorStack | undefined): CellView =>
  stack && !stack.isEmpty
    ? { coord, ...stackLook(stack) }
    : { coord, label: '', color: COLORS.cellEmpty };

/**
 * Shows Hexa Sort: every stack with all its tokens and its top run as label, the one stack on offer as a
 * one-cell piece in slot 0 with the same label (SRT-02), the score (FUN-06), and the goals met against the level's goals as the
 * progress bar (SRT-04, SRT-05). The goal count is the level's, not SortState's, so it comes with the level.
 */
export class SortPresenter implements IStatePresenter<SortState, SortStats, SortLevel> {
  present(state: SortState, stats: SortStats, level?: SortLevel): GameView {
    const cells = [...state.board.coords()].map((coord) => cellOf(coord, state.board.get(coord)));
    const offered: PieceView = { cells: [HexCoord.of(0, 0)], ...stackLook(state.offered) };
    return {
      cells,
      score: [{ label: 'match.score', value: String(stats.score) }],
      pieces: [offered],
      progress: level && { label: 'match.goals', current: state.goalsMet, target: level.goals },
    };
  }

  /**
   * One frame per transfer and per clear of the cascade, in the order they happened (SRT-03, SRT-04): the top
   * run travels from its stack onto the other, or leaves the board, over the stacks as they are at that moment.
   * It follows the events on a copy of the board the turn was played on, where the offered stack is first placed.
   */
  frames(before: SortState, events: readonly GameEvent[]): readonly Frame[] {
    const stacks = before.board.copy();
    const cells = () => [...stacks.coords()].map((coord) => cellOf(coord, stacks.get(coord)));
    const frames: Frame[] = [];
    for (const event of events) {
      if (event instanceof StackPlaced) {
        stacks.set(event.cell, before.offered);
      } else if (event instanceof TokensTransferred) {
        const from = stacks.get(event.from);
        const to = stacks.get(event.to);
        if (!from || !to) continue;
        const after = from.transferTopRunTo(to);
        stacks.set(event.from, after.from.isEmpty ? undefined : after.from);
        frames.push({
          cells: cells(),
          flights: [
            {
              from: event.from,
              to: event.to,
              ...topRunLook(from),
              fromHeight: after.from.size,
              toHeight: to.size,
            },
          ],
        });
        stacks.set(event.to, after.to);
      } else if (event instanceof StackCleared) {
        const stack = stacks.get(event.cell);
        if (!stack) continue;
        const rest = stack.withoutTopRun();
        stacks.set(event.cell, rest.isEmpty ? undefined : rest);
        frames.push({
          cells: cells(),
          flights: [{ from: event.cell, ...topRunLook(stack), fromHeight: rest.size }],
        });
      }
    }
    return frames;
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: SortStats): MatchSummary {
    return { score: stats.score };
  }
}
