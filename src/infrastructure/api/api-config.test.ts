import { apiBaseUrl } from './api-config';

describe('apiBaseUrl', () => {
  it('should_return_the_configured_url_when_it_is_set', () => {
    // Arrange
    const configured = 'https://api.example.com';

    // Act
    const url = apiBaseUrl(configured);

    // Assert
    expect(url).toBe('https://api.example.com');
  });

  it('should_drop_the_trailing_slashes_when_the_url_ends_with_them', () => {
    // Arrange
    const configured = 'https://api.example.com/v1//';

    // Act
    const url = apiBaseUrl(configured);

    // Assert
    expect(url).toBe('https://api.example.com/v1');
  });

  it('should_throw_when_the_url_is_not_configured', () => {
    // Arrange
    const configured = undefined;

    // Act
    const read = () => apiBaseUrl(configured);

    // Assert
    expect(read).toThrow('EXPO_PUBLIC_API_URL');
  });

  it('should_throw_when_the_url_is_blank', () => {
    // Arrange
    const configured = '  ';

    // Act
    const read = () => apiBaseUrl(configured);

    // Assert
    expect(read).toThrow('EXPO_PUBLIC_API_URL');
  });
});
