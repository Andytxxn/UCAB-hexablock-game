import { GameView } from './game-view';
import { MatchSummary } from './match-summary';

/** Strategy: how one variant shows its state and stats. Each variant has its own; the screen never sees it. */
export interface IStatePresenter<TState, TStats> {
  present(state: TState, stats: TStats): GameView;
  /** The final stats of a finished match, as the end-of-match panel shows them. */
  summarize(stats: TStats): MatchSummary;
}
