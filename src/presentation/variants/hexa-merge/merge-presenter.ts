import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { COLORS } from '@/presentation/theme/colors';
import { VALUE_SCALE, VALUE_SCALE_TOP } from '@/presentation/theme/token-colors';
import { GameView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

/** One colour per tile value: 2, 4, 8… take the steps of the scale in order. */
const TILE_COLORS: ReadonlyMap<number, string> = new Map(
  VALUE_SCALE.map((color, step) => [2 ** (step + 1), color]),
);

/**
 * Shows Hexa Merge: the value of each tile, a colour per value, the score (MRG-07) and the tile that wins the
 * match (MRG-05). The goal is the configuration's, not MergeState's, so it comes in the constructor.
 */
export class MergePresenter implements IStatePresenter<MergeState, MergeStats> {
  constructor(private readonly goal: number) {}

  present(state: MergeState, stats: MergeStats): GameView {
    const cells = [...state.board.coords()].map((coord) => {
      const tile = state.board.get(coord);
      return tile
        ? {
            coord,
            label: String(tile.value),
            color: TILE_COLORS.get(tile.value) ?? VALUE_SCALE_TOP,
            raised: true,
          }
        : { coord, label: '', color: COLORS.cellEmpty };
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

  /** No stars in this game: the summary is its score. */
  summarize(stats: MergeStats): MatchSummary {
    return { score: stats.score };
  }
}
