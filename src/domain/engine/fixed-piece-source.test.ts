import { FixedPieceSource } from './fixed-piece-source';

const start = { seed: 7, draw: 0 };

describe('FixedPieceSource', () => {
  it('should_draw_the_pieces_in_order_when_drawing_on', () => {
    // Arrange
    const source = new FixedPieceSource(['a', 'b']);

    // Act
    const first = source.draw(start);
    const second = source.draw(first!.next);

    // Assert
    expect([first?.piece, second?.piece]).toEqual(['a', 'b']);
  });

  it('should_draw_nothing_when_the_list_is_exhausted', () => {
    // Arrange
    const source = new FixedPieceSource(['a']);

    // Act
    const drawn = source.draw({ seed: 7, draw: 1 });

    // Assert
    expect(drawn).toBeUndefined();
  });
});
