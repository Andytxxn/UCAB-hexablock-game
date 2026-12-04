import { FakeRandom } from '../../../../tests/fakes/fake-random';
import { RandomStackSource } from './random-stack-source';

const shape = { minHeight: 2, maxHeight: 6, maxRuns: 3 };
const source = (values: number[], palette = ['red', 'green', 'blue']) =>
  new RandomStackSource(new FakeRandom(values), palette, shape);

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
});
