import { HexCoord } from '@/domain/hex/hex-coord';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameView, ProgressView } from '@/presentation/viewmodel/game-view';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import { MatchSummary } from '@/presentation/viewmodel/match-summary';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/** One cell, the score, the id of the level the match started on (`-` without one) and `progress`, if any. */
const oneCellView = (level?: LevelDefinition, progress?: ProgressView): GameView => ({
  cells: [{ coord: HexCoord.of(0, 0), label: '2', color: '#FFFFFF' }],
  score: [
    { label: 'match.score', value: '0' },
    { label: 'level', value: level?.id ?? '-' },
  ],
  pieces: [],
  progress,
});

/**
 * A scripted match for the screen tests: the n-th `start()` begins a match already in the n-th outcome
 * (the last one repeats), so a test can show a finished match without playing it. Its view shows the level
 * it started on, and `progress` when given. Gestures do nothing. A finished match sums up as `score`.
 */
export class FakeVariantModule implements IVariantModule {
  private starts = 0;
  private current = MatchOutcome.Playing;
  private level?: LevelDefinition;

  constructor(
    private readonly outcomes: readonly MatchOutcome[],
    private readonly score = 0,
    private readonly progress?: ProgressView,
  ) {}

  async start(level?: LevelDefinition): Promise<void> {
    this.level = level;
    this.current = this.outcomes[Math.min(this.starts, this.outcomes.length - 1)];
    this.starts++;
  }

  async play(): Promise<void> {}

  async undo(): Promise<void> {}

  async redo(): Promise<void> {}

  canUndo(): boolean {
    return false;
  }

  canRedo(): boolean {
    return false;
  }

  view(): GameView | undefined {
    return this.starts > 0 ? oneCellView(this.level, this.progress) : undefined;
  }

  outcome(): MatchOutcome {
    return this.current;
  }

  summary(): MatchSummary | undefined {
    return this.current === MatchOutcome.Playing ? undefined : { score: this.score };
  }
}
