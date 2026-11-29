import { LevelNumber } from '@/domain/levels/level-number';
import { LevelRecord } from '@/domain/progress/level-record';
import { LevelState } from '@/domain/progress/level-state';
import { PlayerProgress } from '@/domain/progress/player-progress';
import { GameId } from '@/domain/shared/game-id';
import { Score } from '@/domain/shared/score';
import { Stars } from '@/domain/shared/stars';

/** A level record from plain values, so tests read like the backend JSON. */
export const levelRecord = (
  number: number,
  stars: number,
  bestScore: number,
  state: LevelState = LevelState.unlocked,
): LevelRecord =>
  LevelRecord.create({
    number: LevelNumber.of(number),
    state,
    bestStars: Stars.of(stars),
    bestScore: Score.of(bestScore),
  });

export const playerProgress = (
  gameId: GameId,
  highScore: number,
  ...records: LevelRecord[]
): PlayerProgress => PlayerProgress.create({ gameId, highScore: Score.of(highScore), records });

/** Plain data of a record, so results can be compared with toEqual. */
export const recordView = (record: LevelRecord) => ({
  number: record.number.value,
  state: record.state.value,
  bestStars: record.bestStars.value,
  bestScore: record.bestScore.value,
});

/** Plain data of a progress, so results can be compared with toEqual. */
export const progressView = (progress: PlayerProgress) => ({
  highScore: progress.highScore.value,
  records: progress.records.map(recordView),
});
