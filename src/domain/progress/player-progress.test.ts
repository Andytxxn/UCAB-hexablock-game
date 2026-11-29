import { GameId } from '../shared/game-id';
import { LevelRecord, LevelRecordProps } from './level-record';
import { PlayerProgress } from './player-progress';
import { InvalidProgressError, ProgressMismatchError } from './progress-errors';

const LINES = GameId.of('hexa-lines');

const level = (number: number, stars: number, bestScore: number, completed = false) =>
  LevelRecord.create({ number, stars, bestScore, completed });

const progress = (highScore: number, ...records: LevelRecord[]) =>
  PlayerProgress.create({ gameId: LINES, highScore, records });

/** Public data of a progress, so results can be compared with toEqual. */
const view = (p: PlayerProgress): { highScore: number; records: LevelRecordProps[] } => ({
  highScore: p.highScore,
  records: p.records.map((r) => ({ ...r })),
});

describe('PlayerProgress.create', () => {
  it.each([
    { field: 'negative high score', highScore: -1, records: [] },
    {
      field: 'two records for one level',
      highScore: 0,
      records: [level(1, 1, 100), level(1, 3, 900)],
    },
  ])('should_throw_when_values_are_invalid ($field)', ({ highScore, records }) => {
    // Arrange
    const props = { gameId: LINES, highScore, records };

    // Act
    const create = () => PlayerProgress.create(props);

    // Assert
    expect(create).toThrow(InvalidProgressError);
  });
});

describe('PlayerProgress.merge', () => {
  it('should_keep_highest_high_score_when_merging', () => {
    // Arrange
    const local = progress(1200);
    const remote = progress(800);

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(merged.highScore).toBe(1200);
  });

  it('should_keep_highest_stars_and_best_score_when_level_exists_on_both_sides', () => {
    // Arrange
    const local = progress(0, level(1, 3, 500));
    const remote = progress(0, level(1, 1, 900));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(view(merged).records).toEqual([
      { number: 1, stars: 3, bestScore: 900, completed: false },
    ]);
  });

  it('should_mark_level_completed_when_completed_on_either_side', () => {
    // Arrange
    const local = progress(0, level(1, 2, 300, false));
    const remote = progress(0, level(1, 2, 300, true));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(merged.records[0]?.completed).toBe(true);
  });

  it('should_keep_level_when_it_exists_on_only_one_side', () => {
    // Arrange
    const local = progress(0, level(1, 3, 1200, true));
    const remote = progress(0, level(2, 1, 400));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(view(merged).records).toEqual([
      { number: 1, stars: 3, bestScore: 1200, completed: true },
      { number: 2, stars: 1, bestScore: 400, completed: false },
    ]);
  });

  it('should_not_change_progress_when_merging_with_empty', () => {
    // Arrange
    const local = progress(1500, level(1, 3, 1200, true), level(2, 1, 400));

    // Act
    const merged = local.merge(PlayerProgress.empty(LINES));

    // Assert
    expect(view(merged)).toEqual(view(local));
  });

  it('should_return_same_result_when_merge_order_is_swapped', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500), level(3, 0, 50));
    const b = progress(1100, level(1, 1, 900, true), level(2, 2, 700));

    // Act
    const ab = a.merge(b);
    const ba = b.merge(a);

    // Assert
    expect(view(ab)).toEqual(view(ba));
  });

  it('should_not_change_result_when_merge_is_applied_twice', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500));
    const b = progress(1100, level(1, 1, 900, true), level(2, 2, 700));
    const once = a.merge(b);

    // Act
    const twice = once.merge(b);

    // Assert
    expect(view(twice)).toEqual(view(once));
  });

  it('should_throw_when_merging_progress_of_different_games', () => {
    // Arrange
    const lines = progress(100);
    const fit = PlayerProgress.empty(GameId.of('hexa-fit'));

    // Act
    const merge = () => lines.merge(fit);

    // Assert
    expect(merge).toThrow(ProgressMismatchError);
  });
});

describe('PlayerProgress.recordFor', () => {
  it('should_return_record_when_level_has_been_played', () => {
    // Arrange
    const played = progress(0, level(1, 3, 1200, true), level(2, 1, 400));

    // Act
    const record = played.recordFor(2);

    // Assert
    expect(record && { ...record }).toEqual({
      number: 2,
      stars: 1,
      bestScore: 400,
      completed: false,
    });
  });

  it('should_return_null_when_level_has_no_record', () => {
    // Arrange
    const played = progress(0, level(1, 3, 1200, true));

    // Act
    const record = played.recordFor(2);

    // Assert
    expect(record).toBeNull();
  });
});
