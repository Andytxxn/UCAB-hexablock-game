import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Match screen (TST-10, FUN-04, FUN-09)', () => {
  it('should_save_the_unfinished_match_when_the_match_screen_closes', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerClosesTheMatchScreen();

    // Assert
    app.thenTheUnfinishedMatchWasSavedOnce();
  });

  it('should_ask_whether_to_leave_when_the_player_goes_back_during_the_match', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerGoesBackDuringTheMatch();

    // Assert
    app.thenThePlayerIsAskedWhetherToLeave();
  });

  it('should_stay_in_the_match_when_the_player_chooses_to_keep_playing', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerGoesBackAndKeepsPlaying();

    // Assert
    app.thenThePlayerIsInTheMatchAndNotAsked();
  });

  it('should_be_out_of_the_match_when_the_player_confirms_leaving', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerGoesBackAndLeaves();

    // Assert
    app.thenThePlayerIsOutOfTheMatch();
  });

  it('should_keep_redo_in_its_place_disabled_when_only_undo_is_possible', async () => {
    // Arrange
    const app = new AppTestAPI().givenAMoveCanBeUndoneButNoneRedone();

    // Act
    await app.whenTheMatchOpens();

    // Assert
    app.thenTheButtonCanBePressed('Undo').thenTheButtonIsShownDisabled('Redo');
  });

  it('should_fit_the_board_and_the_pieces_in_the_room_when_the_screen_is_short', async () => {
    // Arrange
    const app = new AppTestAPI().givenAMatchWithABoardAndAPieceOnOffer();

    // Act
    await app.whenTheMatchOpensInARoomOf(320, 300);

    // Assert
    app.thenTheBoardAndThePiecesAreNoTallerThan(300);
  });
});
