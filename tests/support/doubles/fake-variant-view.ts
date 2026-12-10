/**
 * The presentation side of the fake variant (tests/support/doubles/fake-variant.ts): what a real variant's presenter
 * is, for the fake game, so the view model is tested with no concrete variant.
 */
import { GameView } from '@/presentation/viewmodel/game-view';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

import { FakeState, FakeStats } from './fake-variant';

/** Shows the running total in the only cell and the points as the one score line. */
export class FakePresenter implements IStatePresenter<FakeState, FakeStats> {
  present(state: FakeState, stats: FakeStats): GameView {
    const cells = [...state.board.coords()].map((coord) => ({
      coord,
      label: String(state.total),
      color: '#FFFFFF',
    }));
    return { cells, score: [{ label: 'match.score', value: String(stats.points) }], pieces: [] };
  }

  summarize(stats: FakeStats): MatchSummary {
    return { score: stats.points };
  }
}
