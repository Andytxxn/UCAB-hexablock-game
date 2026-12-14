import { GameView } from '@/presentation/viewmodel/game-view';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/**
 * Stands in for a variant module at the match screen: a match that is always being played and shows no board
 * unless a test gives it one in `shown`. It counts the calls to `saveUnfinished`, because asking the module to
 * save when the screen closes is the behaviour under test. A test says whether its last move can be undone or
 * redone.
 */
export class RecordingVariantModule implements IVariantModule {
  unfinishedSaves = 0;
  undoable = false;
  redoable = false;
  shown?: GameView;

  async start(): Promise<void> {}

  async play(): Promise<void> {}

  async undo(): Promise<void> {}

  async redo(): Promise<void> {}

  canUndo(): boolean {
    return this.undoable;
  }

  canRedo(): boolean {
    return this.redoable;
  }

  view(): GameView | undefined {
    return this.shown;
  }

  outcome(): MatchOutcome {
    return MatchOutcome.Playing;
  }

  summary(): MatchSummary | undefined {
    return undefined;
  }

  async saveUnfinished(): Promise<void> {
    this.unfinishedSaves += 1;
  }
}
