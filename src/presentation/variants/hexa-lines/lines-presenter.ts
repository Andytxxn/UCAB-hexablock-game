import { GameEvent } from '@/domain/engine/game-event';
import { HexCoord } from '@/domain/hex/hex-coord';
import { Color } from '@/domain/variants/hexa-lines/color';
import { LinesCleared } from '@/domain/variants/hexa-lines/lines-cleared';
import { LinesState } from '@/domain/variants/hexa-lines/lines-state';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { COLORS } from '@/presentation/theme/colors';
import { tokenColor } from '@/presentation/theme/token-colors';
import { CellView, Frame, GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/** How a filled cell looks wherever it is: the colour of the piece that filled it, in relief. */
const filledLook = (color: Color) => ({ label: '', color: tokenColor(color), raised: true });

const cellOf = (coord: HexCoord, color: Color | undefined): CellView =>
  color === undefined
    ? { coord, label: '', color: COLORS.cellEmpty, raised: false }
    : { coord, ...filledLook(color) };

/**
 * Shows Hexa Lines: each filled cell in its piece's colour, the tray with a used slot left empty (LIN-02), the
 * score and the streak (LIN-08). The tray says how many slots it has, so the size lives only in LinesConfig.
 */
export class LinesPresenter implements IStatePresenter<LinesState, LinesStats> {
  present(state: LinesState, stats: LinesStats): GameView {
    const cells = [...state.board.coords()].map((coord) => cellOf(coord, state.board.get(coord)));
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

  /**
   * A turn that cleared lines is one frame (LIN-04): the board with the piece already on it and every emptied
   * cell leaving at once. A turn that cleared nothing is shown at once: the piece lands where it was dropped.
   */
  frames(before: LinesState, events: readonly GameEvent[]): readonly Frame[] {
    // The turn's events mix kinds; each kind tells its own part.
    const emptied = events
      .filter((e): e is LinesCleared => e instanceof LinesCleared)
      .flatMap((cleared) => cleared.cells);
    if (emptied.length === 0) return [];
    const placed = new Map(
      events
        .filter((e): e is PiecePlaced => e instanceof PiecePlaced)
        .flatMap((piece) => piece.cells.map((cell) => [cell.key, piece.color] as const)),
    );
    /** What the cell holds once the piece is on the board and no line is cleared yet. */
    const colorOf = (coord: HexCoord) => placed.get(coord.key) ?? before.board.get(coord);
    const leaving = new Set(emptied.map((cell) => cell.key));
    const cells = [...before.board.coords()].map((coord) =>
      cellOf(coord, leaving.has(coord.key) ? undefined : colorOf(coord)),
    );
    const flights = emptied.flatMap((from) => {
      const color = colorOf(from);
      return color === undefined ? [] : [{ from, ...filledLook(color) }];
    });
    return [{ cells, flights }];
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: LinesStats): MatchSummary {
    return { score: stats.score };
  }
}
