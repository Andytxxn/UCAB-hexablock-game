import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { PieceId } from '@/domain/variants/hexa-fit/fit-piece';
import { CellView, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

const EMPTY_COLOR = '#E5E0D8';
/** One colour per piece, by its place in the level; a level with more pieces starts the list again. */
const PIECE_COLORS = [
  '#E5534B',
  '#4A8FE7',
  '#57AB5A',
  '#E3B341',
  '#986EE2',
  '#F0883E',
  '#39C5BB',
  '#E275AD',
];

/**
 * Shows Hexa Fit: the level's figure as the board, each covered cell in its piece's colour, and the tray with
 * every piece in the level's order, the way the player turned it. A placed piece leaves its slot empty, so slot n
 * is always the n-th piece (FitGestureMapper relies on it). While playing it shows the moves; the score and the
 * stars (FIT-06) exist once the level is won, in the summary.
 */
export class FitPresenter implements IStatePresenter<FitState, FitStats> {
  present(state: FitState, stats: FitStats): GameView {
    const colorOf = new Map<PieceId, string>(
      state.pieces.map((piece, index) => [piece.id, PIECE_COLORS[index % PIECE_COLORS.length]]),
    );
    const cells: CellView[] = [...state.board.coords()].map((coord) => {
      const id = state.board.get(coord);
      const color = id === undefined ? undefined : colorOf.get(id);
      return { coord, label: '', color: color ?? EMPTY_COLOR };
    });
    const offered = new Set(state.offered().map((piece) => piece.id));
    const pieces: (PieceView | undefined)[] = state.pieces.map((piece) =>
      offered.has(piece.id)
        ? { cells: piece.shape.cells, color: colorOf.get(piece.id) ?? EMPTY_COLOR }
        : undefined,
    );
    return { cells, score: [{ label: 'match.moves', value: String(stats.moves) }], pieces };
  }

  summarize(stats: FitStats): MatchSummary {
    return { score: stats.score, stars: stats.stars };
  }
}
