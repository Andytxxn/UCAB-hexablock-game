import { LevelDefinition } from '@/domain/levels/level-definition';

import { GameView } from './game-view';
import { MatchSummary } from './match-summary';

/**
 * Strategy: how one variant shows its state and stats. Each variant has its own; the screen never sees it.
 * `TLevel` is the variant's level type (bounded by LevelDefinition, like StartGameUseCase's), so a presenter
 * reads its own level's fields, such as the goals to reach, with no cast.
 */
export interface IStatePresenter<TState, TStats, TLevel extends LevelDefinition = LevelDefinition> {
  /** `level` is the one the match started on; absent in the endless games. */
  present(state: TState, stats: TStats, level?: TLevel): GameView;
  /** The final stats of a finished match, as the end-of-match panel shows them. */
  summarize(stats: TStats): MatchSummary;
}
