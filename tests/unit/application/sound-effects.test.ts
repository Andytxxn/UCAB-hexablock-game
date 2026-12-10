import { SoundTestAPI } from '@tests/support/api/sound-test-api';

// Only the victory has an effect in these tests.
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
});
