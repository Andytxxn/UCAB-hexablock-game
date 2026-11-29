import { InvalidValueError } from './invalid-value-error';
import { Seed } from './seed';

describe('Seed', () => {
  it.each([-1, 2 ** 32, 3.5])(
    'should_throw_when_seed_is_not_an_unsigned_32_bit_integer (%p)',
    (value) => {
      // Arrange
      const raw = value;

      // Act
      const create = () => Seed.of(raw);

      // Assert
      expect(create).toThrow(InvalidValueError);
    },
  );

  it('should_accept_the_largest_unsigned_32_bit_integer', () => {
    // Arrange
    const raw = 2 ** 32 - 1;

    // Act
    const seed = Seed.of(raw);

    // Assert
    expect(seed.value).toBe(raw);
  });
});
