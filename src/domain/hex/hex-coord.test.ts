import { InvalidValueError } from '../shared/invalid-value-error';
import { HexCoord } from './hex-coord';

describe('HexCoord', () => {
  it.each([
    { q: 0.5, r: 0 },
    { q: 0, r: Number.NaN },
  ])('should_throw_when_a_component_is_not_an_integer ($q, $r)', ({ q, r }) => {
    // Arrange
    const components = { q, r };

    // Act
    const create = () => HexCoord.of(components.q, components.r);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it('should_be_equal_when_both_components_match', () => {
    // Arrange
    const a = HexCoord.of(2, -1);

    // Act
    const equal = a.equals(HexCoord.of(2, -1));

    // Assert
    expect(equal).toBe(true);
  });

  it('should_not_be_equal_when_a_component_differs', () => {
    // Arrange
    const a = HexCoord.of(2, -1);

    // Act
    const equal = a.equals(HexCoord.of(-1, 2));

    // Assert
    expect(equal).toBe(false);
  });
});
