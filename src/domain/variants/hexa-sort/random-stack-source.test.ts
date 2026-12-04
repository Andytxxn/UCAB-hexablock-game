import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { RandomStackSource } from './random-stack-source';

const shape = { minHeight: 2, maxHeight: 6, maxRuns: 3 };
const source = (values: number[], palette = ['red', 'green', 'blue'], stackShape = shape) =>
  new RandomStackSource(new FakeRandom(values), palette, stackShape, 10);

describe('RandomStackSource', () => {
  it('should_draw_the_shortest_single_colour_stack_when_every_draw_is_low', () => {
    // Act
    const { piece, next } = source([0]).draw({ seed: 1, draw: 0 });

    // Assert
    expect(piece.tokens).toEqual(['red', 'red']);
    expect(next).toEqual({ seed: 1, draw: 4 });
  });

  it('should_draw_the_tallest_stack_with_no_colour_twice_in_a_row_when_every_draw_is_high', () => {
    // Act
    const { piece } = source([0.99]).draw({ seed: 1, draw: 0 });

    // Assert: runs of blue, green, blue; the 3 spare tokens go to the last run
    expect(piece.tokens).toEqual(['blue', 'green', 'blue', 'blue', 'blue', 'blue']);
  });

  it('should_draw_one_run_when_the_palette_has_one_colour', () => {
    // Act
    const { piece } = source([0.99], ['red']).draw({ seed: 1, draw: 0 });

    // Assert
    expect(piece.tokens).toEqual(Array<string>(6).fill('red'));
  });

  it('should_split_a_tall_stack_into_runs_shorter_than_the_clearing_run_when_its_height_needs_it', () => {
    // Arrange: 12 tokens and one run drawn, but a run of 10 would already be cleared
    const tall = { minHeight: 12, maxHeight: 12, maxRuns: 3 };

    // Act
    const { piece } = source([0], ['red', 'green'], tall).draw({ seed: 1, draw: 0 });

    // Assert: the spare tokens fill the first run up to 9, then the next one
    expect(piece.tokens).toEqual([...Array<string>(9).fill('red'), 'green', 'green', 'green']);
  });

  it.each([
    {
      name: 'one_colour_cannot_hold_ten',
      palette: ['red'],
      stackShape: { minHeight: 2, maxHeight: 10, maxRuns: 3 },
    },
    {
      name: 'two_runs_of_nine_cannot_hold_nineteen',
      palette: ['red', 'green'],
      stackShape: { minHeight: 2, maxHeight: 19, maxRuns: 2 },
    },
  ])('should_reject_the_shape_when_$name', ({ palette, stackShape }) => {
    // Act
    const create = () => source([0], palette, stackShape);

    // Assert
    expect(create).toThrow(RangeError);
  });
});
