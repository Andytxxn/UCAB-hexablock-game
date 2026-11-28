import { InvalidValueError } from './invalid-value-error';
import { UndoLimit } from './undo-limit';

describe('UndoLimit', () => {
  it.each([0, -1, 1.5])('should_throw_when_a_bounded_limit_is_not_positive (%p)', (value) => {
    // Arrange
    const raw = value;

    // Act
    const create = () => UndoLimit.of(raw);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it('should_not_allow_undo_when_limit_is_none', () => {
    // Arrange
    const limit = UndoLimit.none;

    // Act
    const allows = limit.allowsUndo();

    // Assert
    expect(allows).toBe(false);
  });

  it('should_keep_only_the_latest_items_when_bounded', () => {
    // Arrange
    const limit = UndoLimit.of(2);

    // Act
    const kept = limit.keepLatest(['a', 'b', 'c']);

    // Assert
    expect(kept).toEqual(['b', 'c']);
  });

  it('should_keep_every_item_when_unlimited', () => {
    // Arrange
    const limit = UndoLimit.unlimited;

    // Act
    const kept = limit.keepLatest(['a', 'b', 'c']);

    // Assert
    expect(kept).toEqual(['a', 'b', 'c']);
  });
});
