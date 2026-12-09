import { HexCoord } from '@/domain/hex/hex-coord';
import { ColorStack, TokenColor } from '@/domain/variants/hexa-sort/color-stack';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { CellView, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

const EMPTY_COLOR = '#E5E0D8';
/** A colour name the table below does not know, so a new colour in a level file still shows. */
const FALLBACK_COLOR = '#8A8178';
/** How each colour name of the level files (SortLevel.colors) looks on screen. */
const COLORS: ReadonlyMap<TokenColor, string> = new Map([
  ['red', '#E5534B'],
  ['orange', '#F0883E'],
  ['yellow', '#E3B341'],
  ['green', '#57AB5A'],
  ['blue', '#4A8FE7'],
  ['purple', '#986EE2'],
]);

const screenColor = (color: TokenColor): string => COLORS.get(color) ?? FALLBACK_COLOR;

/**
 * A stack as layers bottom to top (SRT-01): only its top run moves, so every token must show, and its label is
 * the length of that run, the tokens a placement would move.
 */
const stackLook = (stack: ColorStack) => ({
  label: String(stack.topRun),
  color: screenColor(stack.top ?? ''),
  layers: stack.tokens.map(screenColor),
});

/**
 * Shows Hexa Sort: every stack with all its tokens and its top run as label, the one stack on offer as a
 * one-cell piece in slot 0 (SRT-02), the score (FUN-06), and the goals met against the level's goals as the
 * progress bar (SRT-04, SRT-05). The goal count is the level's, not SortState's, so it comes with the level.
 */
export class SortPresenter implements IStatePresenter<SortState, SortStats, SortLevel> {
  present(state: SortState, stats: SortStats, level?: SortLevel): GameView {
    const cells: CellView[] = [...state.board.coords()].map((coord) => {
      const stack = state.board.get(coord);
      return stack ? { coord, ...stackLook(stack) } : { coord, label: '', color: EMPTY_COLOR };
    });
    const { color, layers } = stackLook(state.offered);
    const offered: PieceView = { cells: [HexCoord.of(0, 0)], color, layers };
    return {
      cells,
      score: [{ label: 'match.score', value: String(stats.score) }],
      pieces: [offered],
      progress: level && { label: 'match.goals', current: state.goalsMet, target: level.goals },
    };
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: SortStats): MatchSummary {
    return { score: stats.score };
  }
}
