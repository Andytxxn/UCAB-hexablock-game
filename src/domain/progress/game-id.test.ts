import { toGameId } from './game-id';
import { InvalidGameIdError } from './progress-errors';

describe('GameId', () => {
  it('should_create_game_id_when_value_is_kebab_case', () => {
    // Arrange
    const value = 'hexa-lines';

    // Act
    const gameId = toGameId(value);

    // Assert
    expect(gameId).toBe('hexa-lines');
  });

  it.each(['', 'Hexa Lines', 'hexa_lines', '-hexa'])(
    'should_throw_when_value_is_not_kebab_case (%p)',
    (value) => {
      // Arrange
      const invalid = value;

      // Act
      const create = () => toGameId(invalid);

      // Assert
      expect(create).toThrow(InvalidGameIdError);
    },
  );
});
