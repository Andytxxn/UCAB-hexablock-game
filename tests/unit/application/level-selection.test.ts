import { LevelsTestAPI } from '@tests/support/api/levels-test-api';

describe('Level selection: the levels of a game and their state for the player (FUN-02, FUN-05)', () => {
  it('should_list_every_level_of_the_game_with_its_state_for_the_player_when_levels_are_asked', async () => {
    // Arrange
    const levels = new LevelsTestAPI()
      .givenTheGameHasLevels(3)
      .givenAnotherGameHasLevels(2)
      .givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    await levels.whenTheLevelsAreAsked();

    // Assert
    levels.thenTheLevelsAre([1, 'completed'], [2, 'unlocked'], [3, 'locked']);
  });

  it('should_list_only_the_first_level_unlocked_when_the_player_has_no_progress', async () => {
    // Arrange
    const levels = new LevelsTestAPI().givenTheGameHasLevels(3);

    // Act
    await levels.whenTheLevelsAreAsked();

    // Assert
    levels.thenTheLevelsAre([1, 'unlocked'], [2, 'locked'], [3, 'locked']);
  });

  it('should_apply_another_unlock_rule_when_the_game_is_given_one', async () => {
    // Arrange
    const levels = new LevelsTestAPI()
      .givenTheGameHasLevels(3)
      .givenTheGameOpensEveryLevelFromTheStart();

    // Act
    await levels.whenTheLevelsAreAsked();

    // Assert
    levels.thenTheLevelsAre([1, 'unlocked'], [2, 'unlocked'], [3, 'unlocked']);
  });

  it('should_give_the_best_result_of_each_level_played_when_levels_are_asked', async () => {
    // Arrange
    const levels = new LevelsTestAPI()
      .givenTheGameHasLevels(2)
      .givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    await levels.whenTheLevelsAreAsked();

    // Assert
    levels.thenTheBestScoresAre(100, null);
  });
});
