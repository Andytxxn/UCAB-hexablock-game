import { HexCoord } from '@/domain/hex/hex-coord';
import { ColorStack, TokenColor } from '@/domain/variants/hexa-sort/color-stack';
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

/** A stack as layers bottom to top (SRT-01): only its top run moves, so every token must show. */
const stackLook = (stack: ColorStack) => ({
  color: screenColor(stack.top ?? ''),
  layers: stack.tokens.map(screenColor),
});

/**
 * Shows Hexa Sort: every stack with all its tokens, the one stack on offer as a one-cell piece in slot 0
 * (SRT-02), the score (FUN-06) and the goals met (SRT-05). The level's goal count is not in SortState, so only
 * the goals met are shown for now.
 */
export class SortPresenter implements IStatePresenter<SortState, SortStats> {
  present(state: SortState, stats: SortStats): GameView {
    const cells: CellView[] = [...state.board.coords()].map((coord) => {
      const stack = state.board.get(coord);
      return stack
        ? { coord, label: '', ...stackLook(stack) }
        : { coord, label: '', color: EMPTY_COLOR };
    });
    const offered: PieceView = { cells: [HexCoord.of(0, 0)], ...stackLook(state.offered) };
    return {
      cells,
      score: [
        { label: 'match.score', value: String(stats.score) },
        { label: 'match.goals', value: String(state.goalsMet) },
      ],
      pieces: [offered],
    };
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: SortStats): MatchSummary {
    return { score: stats.score };
  }
}
