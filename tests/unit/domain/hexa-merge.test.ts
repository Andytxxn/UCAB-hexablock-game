import { HexaMergeTestAPI } from '@tests/support/api/hexa-merge-test-api';

const CENTRE = [0, 0] as const;

describe('Hexa Merge (MRG-01 to MRG-09, FUN-04, FUN-06, FUN-08)', () => {
  it('should_start_on_a_board_of_radius_2_with_two_tiles_when_the_match_starts', () => {
    // Arrange
    const game = new HexaMergeTestAPI();

    // Act
    game.whenTheMatchStarts();

    // Assert: a hexagon of radius 2 has 19 cells
    game.thenTheBoardHasCells(19).thenTheTilesAre(2, 2);
  });

  it('should_start_with_the_same_tiles_when_the_match_starts_from_the_same_seed', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenTheSeed(7);

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenAnotherMatchWithTheSameSeedAndSlidesShowsTheSameBoard();
  });

  it.each([
    { direction: 'east', first: [2, 0], second: [0, 2] },
    { direction: 'north-east', first: [2, -2], second: [2, -1] },
    { direction: 'north-west', first: [0, -2], second: [-1, -1] },
    { direction: 'west', first: [-2, 0], second: [-2, 2] },
    { direction: 'south-west', first: [-2, 2], second: [-1, 2] },
    { direction: 'south-east', first: [0, 2], second: [-1, 2] },
  ] as const)(
    'should_move_every_tile_to_the_edge_when_the_player_slides_$direction',
    ({ direction, first, second }) => {
      // Arrange: two tiles that share no line
      const game = new HexaMergeTestAPI().givenATile(8, CENTRE).givenATile(4, [-1, 2]);

      // Act
      game.whenThePlayerSlides(direction);

      // Assert
      game.thenATileIsAt(8, first).thenATileIsAt(4, second);
    },
  );

  it('should_reject_the_slide_when_it_changes_nothing', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheSlideIsRejected().thenATileIsAt(8, [2, 0]);
  });

  it('should_merge_two_equal_tiles_into_their_double_when_they_collide', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE).givenATile(8, [1, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert: the 2 is the new tile
    game.thenATileIsAt(16, [2, 0]).thenTheTilesAre(16, 2);
  });

  it('should_keep_both_tiles_when_the_tiles_that_collide_are_different', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE).givenATile(4, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenATileIsAt(8, [1, 0]).thenATileIsAt(4, [2, 0]);
  });

  it('should_announce_only_the_tile_that_changed_cell_when_a_slide_moves_one_of_two_tiles', () => {
    // Arrange: the 4 is already on the edge
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE).givenATile(4, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheTilesAnnouncedWentFromTo([CENTRE, [1, 0]]);
  });

  it('should_announce_both_tiles_reaching_the_same_cell_when_they_merge', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, [-2, 0]).givenATile(8, CENTRE);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheTilesAnnouncedWentFromTo(
      [
        [-2, 0],
        [2, 0],
      ],
      [CENTRE, [2, 0]],
    );
  });

  it('should_merge_the_two_tiles_nearest_the_edge_when_three_equal_tiles_collide', () => {
    // Arrange
    const game = new HexaMergeTestAPI()
      .givenATile(8, [-2, 0])
      .givenATile(8, CENTRE)
      .givenATile(8, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenATileIsAt(16, [2, 0]).thenATileIsAt(8, [1, 0]);
  });

  it('should_merge_each_tile_only_once_when_four_equal_tiles_collide', () => {
    // Arrange
    const game = new HexaMergeTestAPI()
      .givenATile(8, [-2, 0])
      .givenATile(8, [-1, 0])
      .givenATile(8, [1, 0])
      .givenATile(8, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert: two 16, not one 32
    game.thenATileIsAt(16, [2, 0]).thenATileIsAt(16, [1, 0]);
  });

  it('should_not_merge_a_tile_again_when_the_tile_a_merge_made_meets_its_equal', () => {
    // Arrange: the two 4 make an 8 right next to the 8
    const game = new HexaMergeTestAPI()
      .givenATile(8, CENTRE)
      .givenATile(4, [1, 0])
      .givenATile(4, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert: two 8, not one 16
    game.thenATileIsAt(8, [2, 0]).thenATileIsAt(8, [1, 0]).thenTheScoreIs(8);
  });

  it('should_drop_a_new_tile_on_an_empty_cell_when_a_slide_is_played', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenATileIsAt(8, [2, 0]).thenTheTilesAre(8, 2);
  });

  // prettier-ignore
  it.each([
    { name: 'should_drop_a_2_when_the_draw_falls_in_the_first_three_quarters', value: 2, draw: 0.74 },
    { name: 'should_drop_a_4_when_the_draw_falls_in_the_last_quarter', value: 4, draw: 0.75 },
  ])('$name', ({ value, draw }) => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE).givenEveryDrawIs(draw);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheTilesAre(8, value);
  });

  it('should_drop_no_tile_when_the_slide_is_rejected', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, [2, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheTilesAre(8);
  });

  it('should_play_the_same_match_when_the_seed_and_the_slides_repeat', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenTheSeed(7).givenThePlayerHasSlid('east', 'south-west');

    // Act
    game.whenThePlayerSlides('north-west');

    // Assert
    game.thenAnotherMatchWithTheSameSeedAndSlidesShowsTheSameBoard();
  });

  it('should_win_when_a_merge_makes_the_target_tile', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(1024, CENTRE).givenATile(1024, [1, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenATileIsAt(2048, [2, 0]).thenTheMatchIsWon();
  });

  it('should_win_at_another_tile_when_the_game_is_configured_with_another_target', () => {
    // Arrange
    const game = new HexaMergeTestAPI()
      .givenTheTargetTileIs(16)
      .givenATile(8, CENTRE)
      .givenATile(8, [1, 0]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheMatchIsWon();
  });

  it('should_lose_when_no_slide_changes_the_board', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenABoardOneSlideEastFromHavingNoMoveLeft();

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheSlideIsAccepted().thenTheMatchIsLost();
  });

  it('should_go_on_when_a_slide_can_still_change_the_board', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheMatchGoesOn();
  });

  it('should_score_the_value_of_every_tile_a_merge_produces_when_a_slide_merges', () => {
    // Arrange: two pairs on two lines
    const game = new HexaMergeTestAPI()
      .givenATile(8, CENTRE)
      .givenATile(8, [1, 0])
      .givenATile(4, [0, 1])
      .givenATile(4, [1, 1]);

    // Act
    game.whenThePlayerSlides('east');

    // Assert: a 16 and an 8
    game.thenTheScoreIs(24);
  });

  it('should_score_nothing_when_a_slide_merges_nothing', () => {
    // Arrange
    const game = new HexaMergeTestAPI().givenATile(8, CENTRE);

    // Act
    game.whenThePlayerSlides('east');

    // Assert
    game.thenTheSlideIsAccepted().thenTheScoreIs(0);
  });

  // prettier-ignore
  it.each([
    { name: 'should_be_the_better_match_when_scoring_50_against_30', score: 50, other: 30, verdict: 'better' },
    { name: 'should_not_be_the_better_match_when_scoring_30_against_50', score: 30, other: 50, verdict: 'not better' },
    { name: 'should_not_be_the_better_match_when_scoring_50_against_50', score: 50, other: 50, verdict: 'not better' },
  ] as const)('$name', ({ score, other, verdict }) => {
    // Arrange
    const game = new HexaMergeTestAPI();

    // Act
    game.whenAMatchScoringIsComparedWithAnother(score, other);

    // Assert
    game.thenTheMatchIs(verdict);
  });

  it('should_return_to_the_board_and_score_before_the_slide_when_the_player_undoes', () => {
    // Arrange
    const game = new HexaMergeTestAPI()
      .givenATile(8, CENTRE)
      .givenATile(8, [1, 0])
      .givenThePlayerHasSlid('east');

    // Act
    game.whenThePlayerUndoes();

    // Assert
    game.thenATileIsAt(8, CENTRE).thenATileIsAt(8, [1, 0]).thenTheTilesAre(8, 8).thenTheScoreIs(0);
  });

  it('should_undo_only_one_slide_when_the_player_undoes_twice', () => {
    // Arrange
    const game = new HexaMergeTestAPI()
      .givenATile(8, CENTRE)
      .givenATile(8, [1, 0])
      .givenThePlayerHasSlid('east', 'west')
      .givenThePlayerHasUndone();

    // Act
    game.whenThePlayerUndoes();

    // Assert: the board after the first slide, with its new tile
    game.thenATileIsAt(16, [2, 0]).thenTheTilesAre(16, 2).thenTheScoreIs(16);
  });
});
