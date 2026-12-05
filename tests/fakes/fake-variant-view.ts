/**
 * The presentation side of the fake variant (tests/fakes/fake-variant.ts): what a real variant's presenter
 * and gesture mapper are, for the fake game, so the view model is tested with no concrete variant.
 */
import { GameView } from '@/presentation/viewmodel/game-view';
import { Gesture } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';
import { IStatePresenter } from '@/presentation/viewmodel/state-presenter';

import { FakeMove, FakeState, FakeStats } from './fake-variant';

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
}

/** Turns every gesture into the same move. */
export class FixedMoveMapper implements IGestureMapper<FakeMove> {
  constructor(private readonly move: FakeMove) {}

  toMove(_gesture: Gesture): FakeMove {
    return this.move;
  }
}
