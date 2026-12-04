import { FakeRandom } from '../../../tests/fakes/fake-random';
import { RandomPieceSource } from './random-piece-source';

const start = { seed: 7, draw: 0 };

describe('RandomPieceSource', () => {
  it.each([
    { value: 0, piece: 2 },
    { value: 0.89, piece: 2 },
    { value: 0.9, piece: 4 },
    { value: 0.99, piece: 4 },
  ])('should_draw_$piece_when_the_random_value_is_$value', ({ value, piece }) => {
    // Arrange: weights 9 to 1, so 2 takes [0, 0.9) and 4 takes [0.9, 1)
    const source = new RandomPieceSource(new FakeRandom([value]), [
      { piece: 2, weight: 9 },
      { piece: 4, weight: 1 },
    ]);

    // Act
    const drawn = source.draw(start);

    // Assert
    expect(drawn?.piece).toBe(piece);
  });

  it('should_move_the_cursor_one_draw_on_when_drawing', () => {
    // Arrange
    const source = new RandomPieceSource(new FakeRandom([0.5]), [{ piece: 'a', weight: 1 }]);

    // Act
    const drawn = source.draw(start);

    // Assert
    expect(drawn?.next).toEqual({ seed: 7, draw: 1 });
  });

  it('should_give_the_same_piece_when_drawing_twice_from_the_same_cursor', () => {
    // Arrange
    const source = new RandomPieceSource(new FakeRandom([0.1, 0.95]), [
      { piece: 2, weight: 9 },
      { piece: 4, weight: 1 },
    ]);

    // Act
    const first = source.draw({ seed: 7, draw: 1 });
    const again = source.draw({ seed: 7, draw: 1 });

    // Assert
    expect(again).toEqual(first);
  });

  it.each([
    { name: 'empty', catalogue: [] },
    { name: 'weighted zero', catalogue: [{ piece: 'a', weight: 0 }] },
  ])('should_reject_the_catalogue_when_it_is_$name', ({ catalogue }) => {
    // Arrange
    const build = () => new RandomPieceSource(new FakeRandom([0]), catalogue);

    // Act / Assert
    expect(build).toThrow(RangeError);
  });
});
