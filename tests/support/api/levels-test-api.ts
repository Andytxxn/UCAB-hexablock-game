import { GetLevelsUseCase, LevelWithState } from '@/application/use-cases/get-levels';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelState } from '@/domain/progress/level-state';
import { ILevelUnlockPolicy } from '@/domain/progress/level-unlock-policy';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { InMemoryLevelRepository } from '@tests/support/doubles/in-memory-level-repository';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';

import { LevelMother } from '../mothers/level-mother';
import { MatchResultMother, SortResult } from '../mothers/match-result-mother';
import { LevelProgressMother } from '../mothers/progress-mother';

/** Another unlock rule a game could be given: every level is open from the start. */
class EveryLevelOpen implements ILevelUnlockPolicy {
  stateOf(): LevelState {
    return LevelState.Unlocked;
  }
}

/** A level as the level selection lists it. */
export type ListedLevel = readonly [number: number, state: 'locked' | 'unlocked' | 'completed'];

/**
 * Testing API of level selection (FUN-02, FUN-05): the levels of a game with their state for the player.
 * The game is Hexa Sort, with in-memory levels and progress, and levels unlock in order unless told.
 */
export class LevelsTestAPI {
  private levels: LevelDefinition[] = [];
  private progress = LevelProgressMother.neverPlayed();
  private unlock: ILevelUnlockPolicy = new PreviousLevelCompletedUnlock();
  private listed: readonly LevelWithState<LevelDefinition, SortStats>[] = [];

  givenTheGameHasLevels(count: number): this {
    this.levels.push(...LevelMother.firstLevelsOf(HEXA_SORT, count));
    return this;
  }

  givenAnotherGameHasLevels(count: number): this {
    this.levels.push(...LevelMother.firstLevelsOf('another-game', count));
    return this;
  }

  givenARecordOfLevel(level: number, result: SortResult): this {
    this.progress = LevelProgressMother.alsoWith(
      this.progress,
      MatchResultMother.sort(result, level),
    );
    return this;
  }

  givenTheGameOpensEveryLevelFromTheStart(): this {
    this.unlock = new EveryLevelOpen();
    return this;
  }

  async whenTheLevelsAreAsked(): Promise<this> {
    const progress = new InMemoryProgressRepository<LevelProgress<SortStats>>(
      () => LevelProgressMother.neverPlayed(),
      this.progress,
    );
    this.listed = await new GetLevelsUseCase(
      new InMemoryLevelRepository(this.levels),
      progress,
      this.unlock,
    ).execute({ gameId: HEXA_SORT });
    return this;
  }

  /** The score of the best result on record of each level listed, in order; `null` for a level never played. */
  thenTheBestScoresAre(...scores: (number | null)[]): this {
    expect(this.listed.map(({ record }) => record?.score ?? null)).toEqual(scores);
    return this;
  }

  /** Every level listed, in order, as `[number, state]`. */
  thenTheLevelsAre(...levels: ListedLevel[]): this {
    expect(this.listed.map(({ level, state }) => [level.number, state])).toEqual(levels);
    return this;
  }
}
