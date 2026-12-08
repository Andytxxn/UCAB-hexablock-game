import { Color } from '@/domain/variants/hexa-lines/color';
import { LinesState } from '@/domain/variants/hexa-lines/lines-state';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

const EMPTY_COLOR = '#E5E0D8';
/** A colour name the table below does not know, so a new shape in the config still shows. */
const FALLBACK_COLOR = '#8A8178';
/** How each colour name of the catalogue (LinesConfig) looks on screen. */
const COLORS: ReadonlyMap<Color, string> = new Map([
  ['red', '#E5534B'],
  ['orange', '#F0883E'],
  ['yellow', '#E3B341'],
  ['green', '#57AB5A'],
  ['teal', '#39C5BB'],
  ['blue', '#4A8FE7'],
  ['purple', '#986EE2'],
  ['pink', '#E275AD'],
]);

const screenColor = (color: Color): string => COLORS.get(color) ?? FALLBACK_COLOR;

/**
 * Shows Hexa Lines: each filled cell in its piece's colour, the tray with a used slot left empty (LIN-02), the
 * score and the streak (LIN-08). The tray says how many slots it has, so the size lives only in LinesConfig.
 */
export class LinesPresenter implements IStatePresenter<LinesState, LinesStats> {
  present(state: LinesState, stats: LinesStats): GameView {
    const cells = [...state.board.coords()].map((coord) => {
      const color = state.board.get(coord);
      return { coord, label: '', color: color === undefined ? EMPTY_COLOR : screenColor(color) };
    });
    const pieces: (PieceView | undefined)[] = state.tray
      .slots()
      .map(({ piece, isUsed }) =>
        isUsed ? undefined : { cells: piece.shape.cells, color: screenColor(piece.color) },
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

  /** No stars in this game: the summary is its score. */
  summarize(stats: LinesStats): MatchSummary {
    return { score: stats.score };
  }
}
