import { GameEvent } from '@/domain/engine/game-event';
import { HexCoord } from '@/domain/hex/hex-coord';
import { IMergeEventVisitor } from '@/domain/variants/hexa-merge/merge-event-visitor';
import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { NumberTile } from '@/domain/variants/hexa-merge/number-tile';
import { TileSlide } from '@/domain/variants/hexa-merge/tiles-slid';
import { COLORS } from '@/presentation/theme/colors';
import { VALUE_SCALE, VALUE_SCALE_TOP } from '@/presentation/theme/token-colors';
import { CellView, Frame, GameView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/** One colour per tile value: 2, 4, 8… take the steps of the scale in order. */
const TILE_COLORS: ReadonlyMap<number, string> = new Map(
  VALUE_SCALE.map((color, step) => [2 ** (step + 1), color]),
);

/** How a tile looks wherever it is: its value and the colour of that value. */
const tileLook = (tile: NumberTile) => ({
  label: String(tile.value),
  color: TILE_COLORS.get(tile.value) ?? VALUE_SCALE_TOP,
  raised: true,
});

const emptyCell = (coord: HexCoord): CellView => ({ coord, label: '', color: COLORS.cellEmpty });

/**
 * Shows Hexa Merge: the value of each tile, a colour per value, the score (MRG-07) and the tile that wins the
 * match (MRG-05). The goal is the configuration's, not MergeState's, so it comes in the constructor.
 */
export class MergePresenter implements IStatePresenter<MergeState, MergeStats> {
  constructor(private readonly goal: number) {}

  present(state: MergeState, stats: MergeStats): GameView {
    const cells = [...state.board.coords()].map((coord) => {
      const tile = state.board.get(coord);
      return tile ? { coord, ...tileLook(tile) } : emptyCell(coord);
    });
    return {
      cells,
      score: [
        { label: 'match.score', value: String(stats.score) },
        { label: 'match.goal', value: String(this.goal) },
      ],
      pieces: [],
    };
  }

  /**
   * One frame: every tile the slide moved travels from its cell to the one it reached, all at once (MRG-02),
   * over the board as it was with those cells empty. The merged values and the new tile show when it ends.
   */
  frames(before: MergeState, events: readonly GameEvent[]): readonly Frame[] {
    // The turn's events mix kinds; only the slide tells where the tiles went.
    const slides: TileSlide[] = [];
    const turn: IMergeEventVisitor = { tilesSlid: (slid) => void slides.push(...slid.slides) };
    events.forEach((e) => e.accept(turn));
    if (slides.length === 0) return [];
    const leaving = new Set(slides.map(({ from }) => from.key));
    const cells = [...before.board.coords()].map((coord) => {
      const tile = before.board.get(coord);
      return tile && !leaving.has(coord.key) ? { coord, ...tileLook(tile) } : emptyCell(coord);
    });
    const flights = slides.flatMap(({ from, to }) => {
      const tile = before.board.get(from);
      return tile ? [{ from, to, ...tileLook(tile) }] : [];
    });
    return [{ cells, flights }];
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: MergeStats): MatchSummary {
    return { score: stats.score };
  }
}
