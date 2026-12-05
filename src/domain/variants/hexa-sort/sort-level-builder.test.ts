import { Difficulty } from '../../levels/difficulty';
import { InvalidLevelError } from '../../levels/invalid-level-error';
import { HEXA_SORT } from './hexa-sort-id';
import { SortLevelBuilder } from './sort-level-builder';

/** A valid level. Each test changes one part. */
const valid = () =>
  new SortLevelBuilder().level('hexa-sort-01', 1, Difficulty.Easy).goals(2).colors(['red', 'blue']);

describe('SortLevelBuilder', () => {
  it('should_build_the_level_when_every_invariant_holds', () => {
    // Act
    const level = valid().build();

    // Assert
    expect(level).toEqual({
      id: 'hexa-sort-01',
      gameId: HEXA_SORT,
      number: 1,
      difficulty: Difficulty.Easy,
      goals: 2,
      colors: ['red', 'blue'],
    });
  });

  it.each<{ name: string; change: (b: SortLevelBuilder) => SortLevelBuilder }>([
    { name: 'the_number_is_below_1', change: (b) => b.level('x', 0, Difficulty.Easy) },
    { name: 'it_has_no_goals', change: (b) => b.goals(0) },
    { name: 'it_has_no_colours', change: (b) => b.colors([]) },
    { name: 'a_colour_repeats', change: (b) => b.colors(['red', 'red']) },
  ])('should_reject_the_level_when_$name', ({ change }) => {
    // Act
    const build = () => change(valid()).build();

    // Assert
    expect(build).toThrow(InvalidLevelError);
  });
});
