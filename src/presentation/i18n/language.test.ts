import { Language, resolveLanguage } from './language';

describe('resolveLanguage', () => {
  it.each([
    ['en', Language.English],
    ['es', Language.Spanish],
    ['fr', Language.Spanish],
    [undefined, Language.Spanish],
  ])(
    'should_use_the_device_language_when_supported_and_spanish_otherwise (%s)',
    (deviceLanguage, expected) => {
      // Arrange
      const code = deviceLanguage;

      // Act
      const language = resolveLanguage(code);

      // Assert
      expect(language).toBe(expected);
    },
  );
});
