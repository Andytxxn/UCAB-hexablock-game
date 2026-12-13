import { CounterBasedRandom } from '@/infrastructure/system/counter-based-random';
import { FixedSeedSource, configuredSeedSource } from '@/infrastructure/system/fixed-seed-source';

const drawsOf = (seed: number, count: number): number[] =>
  Array.from({ length: count }, (_, draw) => new CounterBasedRandom().at(seed, draw));

describe('Seeded random generator of the app (MRG-08)', () => {
  it('should_draw_the_same_value_when_the_seed_and_the_draw_repeat', () => {
    // Arrange
    const random = new CounterBasedRandom();

    // Act
    const first = random.at(42, 7);
    const again = random.at(42, 7);

    // Assert
    expect(again).toBe(first);
  });

  it('should_draw_different_sequences_when_the_seeds_differ', () => {
    // Arrange
    const count = 20;

    // Act
    const one = drawsOf(1, count);
    const two = drawsOf(2, count);

    // Assert
    expect(two).not.toEqual(one);
  });

  it('should_spread_the_values_evenly_between_0_and_1_when_drawing_many', () => {
    // Arrange: ten buckets of one tenth each; a value outside [0, 1) lands in none
    const buckets = new Array<number>(10).fill(0);

    // Act
    drawsOf(7, 10_000).forEach((value) => buckets[Math.floor(value * 10)]++);

    // Assert: about 1000 per bucket; 10% slack is far beyond chance for a decent generator
    expect(buckets.filter((count) => count > 900 && count < 1100)).toHaveLength(10);
  });

  it('should_start_every_match_from_the_seed_of_the_start_command_when_it_gives_one', () => {
    // Arrange
    const seeds = configuredSeedSource('7', new FixedSeedSource(99));

    // Act
    const drawn = [seeds.next(), seeds.next()];

    // Assert
    expect(drawn).toEqual([7, 7]);
  });

  it.each([
    ['no seed', undefined],
    ['a seed that is not a number', 'seven'],
  ])('should_leave_the_seed_to_the_app_when_the_start_command_gives_%s', (_case, configured) => {
    // Arrange
    const ofTheApp = new FixedSeedSource(99);

    // Act
    const seeds = configuredSeedSource(configured, ofTheApp);

    // Assert
    expect(seeds.next()).toBe(99);
  });
});
