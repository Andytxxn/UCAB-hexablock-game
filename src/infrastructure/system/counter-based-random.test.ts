import { CounterBasedRandom } from './counter-based-random';

const drawsOf = (seed: number, count: number): number[] =>
  Array.from({ length: count }, (_, draw) => new CounterBasedRandom().at(seed, draw));

describe('CounterBasedRandom', () => {
  it('should_return_the_same_value_when_the_seed_and_draw_repeat', () => {
    // Arrange
    const random = new CounterBasedRandom();

    // Act
    const first = random.at(42, 7);
    const again = random.at(42, 7);

    // Assert
    expect(again).toBe(first);
  });

  it('should_return_values_in_the_unit_interval_when_drawing_many', () => {
    // Arrange
    const seed = 2048;

    // Act
    const values = drawsOf(seed, 10_000);

    // Assert
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  it('should_give_different_sequences_when_the_seeds_differ', () => {
    // Arrange
    const count = 20;

    // Act
    const one = drawsOf(1, count);
    const two = drawsOf(2, count);

    // Assert
    expect(two).not.toEqual(one);
  });

  it('should_spread_values_evenly_when_drawing_many', () => {
    // Arrange
    const buckets = new Array<number>(10).fill(0);

    // Act
    drawsOf(7, 10_000).forEach((v) => buckets[Math.floor(v * 10)]++);

    // Assert: about 1000 per bucket; 10% slack is far beyond chance for a decent generator
    expect(buckets.every((n) => n > 900 && n < 1100)).toBe(true);
  });
});
