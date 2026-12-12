import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { PieceId } from '@/domain/variants/hexa-fit/fit-piece';
import { COLORS } from '@/presentation/theme/colors';
import { TOKEN_PALETTE } from '@/presentation/theme/token-colors';
import { CellView, Frame, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/**
 * Shows Hexa Fit: the level's figure as the board, each covered cell in its piece's colour, and the tray with
 * every piece in the level's order, the way the player turned it. A placed piece leaves its slot empty, so slot n
 * is always the n-th piece (FitGestureMapper relies on it). While playing it shows the moves; the score and the
 * stars (FIT-06) exist once the level is won, in the summary.
 */
export class FitPresenter implements IStatePresenter<FitState, FitStats> {
  present(state: FitState, stats: FitStats): GameView {
    const colorOf = new Map<PieceId, string>(
      state.pieces.map((piece, index) => [
        piece.id,
        // One colour per piece, by its place in the level; with more pieces the palette starts again.
        TOKEN_PALETTE[index % TOKEN_PALETTE.length],
      ]),
    );
    const cells: CellView[] = [...state.board.coords()].map((coord) => {
      const id = state.board.get(coord);
      const color = id === undefined ? undefined : colorOf.get(id);
      return { coord, label: '', color: color ?? COLORS.cellEmpty, raised: id !== undefined };
    });
    const offered = new Set(state.offered().map((piece) => piece.id));
    const pieces: (PieceView | undefined)[] = state.pieces.map((piece) =>
      offered.has(piece.id)
        ? { cells: piece.shape.cells, color: colorOf.get(piece.id) ?? COLORS.cellEmpty }
        : undefined,
    );
    return { cells, score: [{ label: 'match.moves', value: String(stats.moves) }], pieces };
  }

  /** A piece lands where the player drops it: the turn is shown at once. */
  frames(): readonly Frame[] {
    return [];
  }

  summarize(stats: FitStats): MatchSummary {
    return { score: stats.score, stars: stats.stars };
  }
}
