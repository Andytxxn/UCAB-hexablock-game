import { EndlessProgress } from '@/domain/progress/endless-progress';
import { FakeStats } from '@tests/support/doubles/fake-variant';

/** Object Mother: the progress of the fake variant, which keeps the match with the most points. */
export class FakeProgressMother {
  static readonly GAME = 'fake-game';

  static neverPlayed(): EndlessProgress<FakeStats> {
    return { gameId: FakeProgressMother.GAME };
  }

  /** The best match so far scored these points in one move. */
  static withAHighScoreOf(points: number): EndlessProgress<FakeStats> {
    return {
      gameId: FakeProgressMother.GAME,
      best: { points, moves: 1, startedAt: 0, elapsedMs: 0 },
    };
  }
}
