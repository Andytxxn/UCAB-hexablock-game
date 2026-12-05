import { Tray } from './tray';

describe('Tray', () => {
  it('should_offer_every_slot_when_dealt', () => {
    // Arrange
    const tray = Tray.of(['a', 'b', 'c']);

    // Act
    const slots = tray.slots();

    // Assert
    expect(slots.map((s) => s.piece)).toEqual(['a', 'b', 'c']);
    expect(slots.every((s) => !s.isUsed)).toBe(true);
  });

  it('should_keep_a_used_slot_in_its_place_with_its_piece_when_the_piece_is_used', () => {
    // Arrange
    const tray = Tray.of(['a', 'b', 'c']);

    // Act
    const used = tray.use(1);

    // Assert
    expect(used.slots()).toHaveLength(3);
    expect(used.slots()[1]).toEqual({ piece: 'b', isUsed: true });
    expect(used.piece(1)).toBeUndefined();
    expect(used.pieces()).toEqual(['a', 'c']);
  });

  it('should_offer_the_piece_again_when_its_slot_is_released', () => {
    // Arrange
    const tray = Tray.of(['a', 'b', 'c']).use(1);

    // Act
    const released = tray.release(1);

    // Assert
    expect(released.piece(1)).toBe('b');
  });

  it('should_be_used_up_when_every_slot_is_used', () => {
    // Arrange
    const tray = Tray.of(['a', 'b']).use(0);

    // Act
    const usedUp = tray.use(1);

    // Assert
    expect(tray.isUsedUp).toBe(false);
    expect(usedUp.isUsedUp).toBe(true);
  });
});
