import { FixedPieceSource } from './fixed-piece-source';
import { SeededDrawCursor } from './piece-source';

describe('FixedPieceSource', () => {
  it('should_draw_the_pieces_in_order_when_drawing_on', () => {
    // Arrange: a level's list needs no seed
    const source = new FixedPieceSource(['a', 'b']);

    // Act
    const first = source.draw({ draw: 0 });
    const second = source.draw(first!.next);

    // Assert
    expect([first?.piece, second?.piece]).toEqual(['a', 'b']);
  });

  it('should_keep_the_rest_of_the_cursor_when_it_carries_more_than_the_draw', () => {
    // Arrange
    const source = new FixedPieceSource<string, SeededDrawCursor>(['a']);

    // Act
    const drawn = source.draw({ seed: 7, draw: 0 });

    // Assert
    expect(drawn?.next).toEqual({ seed: 7, draw: 1 });
  });

  it('should_draw_nothing_when_the_list_is_exhausted', () => {
    // Arrange
    const source = new FixedPieceSource(['a']);

    // Act
    const drawn = source.draw({ draw: 1 });

    // Assert
    expect(drawn).toBeUndefined();
  });
});
