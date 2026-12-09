import { Difficulty } from '@/domain/levels/difficulty';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';

import { FitSolver } from '../../../tests/support/fit-solver';
import { BUNDLED_LEVEL_FILES } from './bundled-levels';
import { FitLevelDecoder } from './fit-level-decoder';
import { SortLevelDecoder } from './sort-level-decoder';

// Every bundled file goes through the same decoders the app uses, so a broken file fails here.
const fitLevels: FitLevel[] = (BUNDLED_LEVEL_FILES.get(HEXA_FIT) ?? [])
  .map((d) => new FitLevelDecoder().decode(d))
  .sort((a, b) => a.number - b.number);
const sortLevels: SortLevel[] = (BUNDLED_LEVEL_FILES.get(HEXA_SORT) ?? [])
  .map((d) => new SortLevelDecoder().decode(d))
  .sort((a, b) => a.number - b.number);

const ORDER = [Difficulty.Easy, Difficulty.Medium, Difficulty.Hard];
const neverEasier = (levels: LevelDefinition[]) =>
  levels.every(
    (l, i) => i === 0 || ORDER.indexOf(l.difficulty) >= ORDER.indexOf(levels[i - 1].difficulty),
  );
const grows = (values: number[]) => values.every((v, i) => i === 0 || v >= values[i - 1]);

describe('bundled levels', () => {
  it.each([
    { game: HEXA_FIT, levels: fitLevels, least: 15 },
    { game: HEXA_SORT, levels: sortLevels, least: 10 },
  ])(
    'should_offer_at_least_$least_$game_levels_numbered_from_1_without_gaps',
    ({ levels, least }) => {
      // Act
      const numbers = levels.map((l) => l.number);

      // Assert
      expect(numbers.length).toBeGreaterThanOrEqual(least);
      expect(numbers).toEqual(numbers.map((_, i) => i + 1));
    },
  );

  it.each([
    { game: HEXA_FIT, levels: fitLevels },
    { game: HEXA_SORT, levels: sortLevels },
  ])('should_use_the_api_id_when_a_level_is_bundled_for_$game', ({ game, levels }) => {
    // Act
    const ids = levels.map((l) => l.id);

    // Assert: the API derives the id as `{gameId}-{number}`, with no zero padding (`hexa-fit-1`).
    expect(ids).toEqual(levels.map((l) => `${game}-${l.number}`));
  });

  it.each([
    { game: HEXA_FIT, levels: fitLevels },
    { game: HEXA_SORT, levels: sortLevels },
  ])('should_never_get_easier_when_the_$game_level_number_grows', ({ levels }) => {
    // Act
    const progressive = neverEasier(levels);

    // Assert
    expect(progressive).toBe(true);
  });

  it('should_grow_in_figure_size_when_the_fit_level_number_grows', () => {
    // Act
    const progressive = grows(fitLevels.map((l) => l.figure.length));

    // Assert
    expect(progressive).toBe(true);
  });

  it('should_grow_in_colours_and_goals_when_the_sort_level_number_grows', () => {
    // Act
    const colours = grows(sortLevels.map((l) => l.colors.length));
    const goals = grows(sortLevels.map((l) => l.goals));

    // Assert
    expect(colours && goals).toBe(true);
  });

  it.each(fitLevels.map((level) => ({ id: level.id, level })))(
    'should_be_solvable_when_the_level_is_$id',
    ({ level }) => {
      // Act
      const solvable = new FitSolver().solves(level);

      // Assert
      expect(solvable).toBe(true);
    },
  );

  it('should_tell_a_level_cannot_be_solved_when_its_pieces_do_not_fit_the_figure', () => {
    // Arrange: a straight line of 4 cells cannot hold a triangle of 3
    const line: FitLevel = {
      ...fitLevels[0],
      figure: [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
      ],
      pieces: [
        {
          id: 'a',
          cells: [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
        },
        { id: 'b', cells: [[0, 0]] },
      ],
    };

    // Act
    const solvable = new FitSolver().solves(line);

    // Assert
    expect(solvable).toBe(false);
  });
});
