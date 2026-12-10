import { HighScoreProgressModel } from '@/domain/progress/high-score-progress-model';
import { LevelProgressModel } from '@/domain/progress/level-progress-model';
import { LevelState } from '@/domain/progress/level-state';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';

import { MatchResultMother, SortResult } from '../mothers/match-result-mother';
import { EndlessProgressMother, LevelProgressMother } from '../mothers/progress-mother';

/**
 * Testing API of progress (ENG-06, FUN-02, FUN-04, FUN-09): the high score of an endless game, the records
 * of a level game and which levels are unlocked. It drives the progress models and the unlock rule of the
 * domain, with the results of Hexa Lines (endless) and Hexa Sort (levels: completed or not, and a score).
 * The application suites will wire the same words on the use cases.
 */
export class ProgressTestAPI {
  private readonly highScores = new HighScoreProgressModel<LinesStats>();
  private readonly levelRecords = new LevelProgressModel<SortStats>();
  private endless = EndlessProgressMother.neverPlayed();
  private levels = LevelProgressMother.neverPlayed();
  private stateAsked?: LevelState;

  givenAHighScoreOf(score: number): this {
    this.endless = EndlessProgressMother.withAHighScoreOf(score);
    return this;
  }

  givenARecordOfLevel(level: number, result: SortResult): this {
    this.levels = LevelProgressMother.alsoWith(this.levels, MatchResultMother.sort(result, level));
    return this;
  }

  whenThePlayerOpensTheGamesForTheFirstTime(): this {
    this.endless = this.highScores.empty(HEXA_LINES);
    this.levels = this.levelRecords.empty(HEXA_SORT);
    return this;
  }

  whenAMatchEndsWithAScoreOf(score: number): this {
    this.endless = this.highScores.record(this.endless, MatchResultMother.linesScoring(score));
    return this;
  }

  whenLevelEndsWith(level: number, result: SortResult): this {
    this.levels = this.levelRecords.record(this.levels, MatchResultMother.sort(result, level));
    return this;
  }

  whenTheStateOfLevelIsAsked(level: number): this {
    this.stateAsked = new PreviousLevelCompletedUnlock().stateOf(this.levels, level);
    return this;
  }

  thenThereIsNoHighScore(): this {
    expect(this.endless.best).toBeUndefined();
    return this;
  }

  thenTheHighScoreIs(score: number): this {
    expect(this.endless.best?.score).toBe(score);
    return this;
  }

  thenThereAreNoLevelRecords(): this {
    expect(this.levels.levels).toEqual([]);
    return this;
  }

  thenTheRecordOfLevelIs(level: number, result: SortResult): this {
    const record = this.levels.levels.find(({ number }) => number === level);
    expect(record).toEqual(MatchResultMother.sort(result, level));
    return this;
  }

  /** The levels that have a record, in the order the progress lists them. */
  thenTheLevelsRecordedAre(...levels: number[]): this {
    expect(this.levels.levels.map(({ number }) => number)).toEqual(levels);
    return this;
  }

  thenTheLevelIs(state: 'locked' | 'unlocked' | 'completed'): this {
    expect(this.stateAsked).toBe(state);
    return this;
  }
}
