import { MathRandomSeedSource } from './math-random-seed-source';

describe('MathRandomSeedSource', () => {
  it('should_scale_the_uniform_value_to_an_unsigned_32_bit_seed_when_asked_for_a_seed', () => {
    // Arrange
    const seeds = new MathRandomSeedSource(() => 0.5);

    // Act
    const seed = seeds.next();

    // Assert
    expect(seed).toBe(2 ** 31);
  });
});
