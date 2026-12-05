import { GameView } from './game-view';

/** Strategy: how one variant shows its state and stats. Each variant has its own; the screen never sees it. */
export interface IStatePresenter<TState, TStats> {
  present(state: TState, stats: TStats): GameView;
}
