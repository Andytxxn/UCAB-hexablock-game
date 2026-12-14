import { SoundTestAPI } from '@tests/support/api/sound-test-api';

// Unless a test takes the sounds of the app, only the victory has an effect.
describe('Sound effects of what a match announces (FUN-10)', () => {
  it('should_play_the_effect_of_the_event_when_the_event_has_one', () => {
    // Arrange
    const sound = new SoundTestAPI();

    // Act
    sound.whenTheMatchAnnounces('the victory');

    // Assert
    sound.thenTheEffectsPlayedAre('win');
  });

  it('should_play_nothing_when_the_event_has_no_effect', () => {
    // Arrange
    const sound = new SoundTestAPI();

    // Act
    sound.whenTheMatchAnnounces('the defeat');

    // Assert
    sound.thenNothingIsPlayed();
  });

  it.each([
    'a_piece_placed_in_hexa_lines',
    'a_piece_placed_in_hexa_fit',
    'a_piece_removed_in_hexa_fit',
    'a_piece_rotated_in_hexa_fit',
    'a_stack_placed_in_hexa_sort',
    'a_slide_in_hexa_merge',
  ] as const)('should_play_the_sound_of_a_move_when_the_match_announces_%s', (announcement) => {
    // Arrange
    const sound = new SoundTestAPI().givenTheSoundsOfTheApp();

    // Act
    sound.whenTheMatchAnnounces(announcement);

    // Assert
    sound.thenTheEffectsPlayedAre('move');
  });
});
