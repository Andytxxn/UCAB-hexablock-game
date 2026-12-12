import { LinesState } from '@/domain/variants/hexa-lines/lines-state';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { COLORS } from '@/presentation/theme/colors';
import { tokenColor } from '@/presentation/theme/token-colors';
import { Frame, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/**
 * Shows Hexa Lines: each filled cell in its piece's colour, the tray with a used slot left empty (LIN-02), the
 * score and the streak (LIN-08). The tray says how many slots it has, so the size lives only in LinesConfig.
 */
export class LinesPresenter implements IStatePresenter<LinesState, LinesStats> {
  present(state: LinesState, stats: LinesStats): GameView {
    const cells = [...state.board.coords()].map((coord) => {
      const color = state.board.get(coord);
      return {
        coord,
        label: '',
        color: color === undefined ? COLORS.cellEmpty : tokenColor(color),
        raised: color !== undefined,
      };
    });
    const pieces: (PieceView | undefined)[] = state.tray
      .slots()
      .map(({ piece, isUsed }) =>
        isUsed ? undefined : { cells: piece.shape.cells, color: tokenColor(piece.color) },
      );
    return {
      cells,
      score: [
        { label: 'match.score', value: String(stats.score) },
        { label: 'match.streak', value: String(stats.streak) },
      ],
      pieces,
    };
  }

  /** A piece lands where the player drops it: the turn is shown at once. */
  frames(): readonly Frame[] {
    return [];
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: LinesStats): MatchSummary {
    return { score: stats.score };
  }
}
