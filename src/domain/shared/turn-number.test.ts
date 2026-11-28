import { TurnNumber } from './turn-number';

describe('TurnNumber', () => {
  it('should_be_one_more_when_advanced', () => {
    // Arrange
    const turn = TurnNumber.first;

    // Act
    const next = turn.next();

    // Assert
    expect(next.value).toBe(1);
    expect(turn.value).toBe(0);
  });
});
