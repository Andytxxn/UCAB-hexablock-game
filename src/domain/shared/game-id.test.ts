import { GameId } from './game-id';
import { InvalidValueError } from './invalid-value-error';

describe('GameId', () => {
  it('should_create_game_id_when_value_is_kebab_case', () => {
    // Arrange
    const value = 'hexa-lines';

    // Act
    const gameId = GameId.of(value);

    // Assert
    expect(gameId.value).toBe('hexa-lines');
  });

  it.each(['', 'Hexa Lines', 'hexa_lines', '-hexa'])(
    'should_throw_when_value_is_not_kebab_case (%p)',
    (value) => {
      // Arrange
      const invalid = value;

      // Act
      const create = () => GameId.of(invalid);

      // Assert
      expect(create).toThrow(InvalidValueError);
    },
  );

  it('should_be_equal_when_values_are_equal', () => {
    // Arrange
    const a = GameId.of('hexa-fit');

    // Act
    const equal = a.equals(GameId.of('hexa-fit'));

    // Assert
    expect(equal).toBe(true);
  });
});
