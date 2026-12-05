import { ColorStack } from './color-stack';

describe('ColorStack', () => {
  it('should_count_only_the_top_run_when_colours_change_below', () => {
    // Arrange
    const stack = ColorStack.of(['red', 'red', 'blue', 'blue', 'blue']);

    // Act
    const run = stack.topRun;

    // Assert
    expect(run).toBe(3);
    expect(stack.top).toBe('blue');
  });

  it('should_move_the_whole_top_run_onto_the_other_stack_when_transferring', () => {
    // Arrange
    const from = ColorStack.of(['green', 'red', 'red']);
    const to = ColorStack.of(['red']);

    // Act
    const result = from.transferTopRunTo(to);

    // Assert
    expect(result.from.tokens).toEqual(['green']);
    expect(result.to.tokens).toEqual(['red', 'red', 'red']);
    expect(result.moved).toBe(2);
  });

  it('should_keep_the_tokens_below_when_its_top_run_is_removed', () => {
    // Arrange
    const stack = ColorStack.of(['green', 'red', 'red']);

    // Act
    const rest = stack.withoutTopRun();

    // Assert
    expect(rest.tokens).toEqual(['green']);
  });

  it('should_be_empty_when_its_only_run_was_transferred', () => {
    // Arrange
    const from = ColorStack.of(['red', 'red']);

    // Act
    const { from: left } = from.transferTopRunTo(ColorStack.of(['red']));

    // Assert
    expect(left.isEmpty).toBe(true);
  });

  it.each([
    { other: ['blue', 'red'], shares: true },
    { other: ['red', 'blue'], shares: false },
  ])('should_share_its_top_$shares_when_the_other_is_$other', ({ other, shares }) => {
    // Arrange
    const stack = ColorStack.of(['red']);

    // Act
    const result = stack.sharesTopWith(ColorStack.of(other));

    // Assert
    expect(result).toBe(shares);
  });
});
