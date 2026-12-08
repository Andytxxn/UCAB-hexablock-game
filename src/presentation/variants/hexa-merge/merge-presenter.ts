import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { GameView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

const EMPTY_COLOR = '#E5E0D8';
/** Tiles above the last value of the table. */
const HIGHEST_COLOR = '#C9A227';
/** One colour per tile value, lighter for the small ones; light enough for dark text. */
const TILE_COLORS: ReadonlyMap<number, string> = new Map([
  [2, '#F5F0E6'],
  [4, '#EFE3C8'],
  [8, '#F6C28B'],
  [16, '#F5A66B'],
  [32, '#F28A6B'],
  [64, '#EE7058'],
  [128, '#F2D36B'],
  [256, '#EFCB55'],
  [512, '#ECC444'],
  [1024, '#E8BC35'],
  [2048, '#E4B424'],
]);

/** Shows Hexa Merge: the value of each tile, a colour per value, and the score (MRG-07). */
export class MergePresenter implements IStatePresenter<MergeState, MergeStats> {
  present(state: MergeState, stats: MergeStats): GameView {
    const cells = [...state.board.coords()].map((coord) => {
      const tile = state.board.get(coord);
      return tile
        ? { coord, label: String(tile.value), color: TILE_COLORS.get(tile.value) ?? HIGHEST_COLOR }
        : { coord, label: '', color: EMPTY_COLOR };
    });
    return { cells, score: [{ label: 'match.score', value: String(stats.score) }], pieces: [] };
  }

  /** No stars in this game: the summary is its score. */
  summarize(stats: MergeStats): MatchSummary {
    return { score: stats.score };
  }
}
