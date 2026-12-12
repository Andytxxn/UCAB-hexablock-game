import { GameEvent } from '@/domain/engine/game-event';
import { LevelDefinition } from '@/domain/levels/level-definition';

import { Frame, GameView } from './game-view';
import { MatchSummary } from './match-summary';

/**
 * Strategy: how one variant shows its state and stats. Each variant has its own; the screen never sees it.
 * `TLevel` is the variant's level type (bounded by LevelDefinition, like StartGameUseCase's), so a presenter
 * reads its own level's fields, such as the goals to reach, with no cast.
 */
export interface IStatePresenter<TState, TStats, TLevel extends LevelDefinition = LevelDefinition> {
  /** `level` is the one the match started on; absent in the endless games. */
  present(state: TState, stats: TStats, level?: TLevel): GameView;
  /**
   * The film of one turn: the board while each thing the turn's `events` tell of happens, in order, and what
   * travels over it. `before` is the state the turn was played on. Empty for a turn that is shown at once.
   */
  frames(before: TState, events: readonly GameEvent[]): readonly Frame[];
  /** The final stats of a finished match, as the end-of-match panel shows them. */
  summarize(stats: TStats): MatchSummary;
}
