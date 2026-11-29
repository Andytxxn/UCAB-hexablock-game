import { GameStatus } from './game-status';

describe('GameStatus', () => {
  it.each([
    { status: GameStatus.playing, over: false },
    { status: GameStatus.won, over: true },
    { status: GameStatus.lost, over: true },
  ])('should_tell_whether_the_match_is_over ($status.value)', ({ status, over }) => {
    // Arrange
    const current = status;

    // Act
    const isOver = current.isOver();

    // Assert
    expect(isOver).toBe(over);
  });
});
