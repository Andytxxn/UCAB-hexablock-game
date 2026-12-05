import { EndlessProgress } from '@/domain/progress/endless-progress';
import { GameId } from '@/domain/shared/game-id';
import { ProgressDto } from './progress-dto';
import { IProgressMapper } from './progress-mapper';
import { HighScoreCodec } from './stats-codecs';

/**
 * Endless progress (Hexa Lines, Hexa Merge) as the API's high score. The API cannot tell "no match yet" from
 * a best of 0 points, so a high score of 0 comes back as no best.
 */
export class EndlessProgressMapper<TStats> implements IProgressMapper<EndlessProgress<TStats>> {
  constructor(private readonly codec: HighScoreCodec<TStats>) {}

  toDto({ best }: EndlessProgress<TStats>): ProgressDto {
    return { highScore: best ? this.codec.scoreOf(best) : 0, records: [] };
  }

  fromDto(gameId: GameId, { highScore }: ProgressDto): EndlessProgress<TStats> {
    return highScore > 0 ? { gameId, best: this.codec.fromScore(highScore) } : { gameId };
  }
}
