# Test plan

The suites this project will have and the tests of each one, written the way `docs/TESTING.md` describes.
Tick a test when it is implemented in the new architecture and seen failing once for the right reason.

- **One suite is one file** with one `describe`. Folders are flat (`docs/TESTING.md`, section 10).
- **Suites belong to aggregates and use cases.** Value objects and helpers have no suite; section 8 says
  which suite covers each of them.
- A line marked **each** is one `it.each`; its cases are listed after the name. Tick it when every case runs.
- Names follow `should_[expected_result]_when_[condition]` (TST-06). They may be reworded while
  implementing, as long as the rule they state stays.
- The requirement ids are those of `docs/SPEC.md`.

## Summary

| Type | Suites | Tests | Requirement |
| --- | --- | --- | --- |
| 1. Unit, domain | 6 | 130 | TST-01, TST-02, TST-03 |
| 2. Unit, application | 10 | 44 | TST-01, TST-04 |
| 3. Unit, presentation | 3 | 33 | TST-01 |
| 4. Integration | 8 | 70 | TST-08, TST-09 |
| 5. UI | 9 | 59 | TST-10, TST-11 |
| 6. Contract | 1 | 14 | TST-12 |
| 7. Architecture | 3 | 20 | — |
| **Total** | **40** | **370** | |

An `it.each` counts as one test. Every section but the UI (section 5) is implemented (2026-12-09): 29
suites, which replaced the 33 test files that were under `src/domain/`, the 15 under `src/application/`,
the 8 of the view model, the gesture mappers and the presenters, the 34 under `src/infrastructure/` and
`src/main/`, and the 4 old integration tests. Section 5 is still to do, except 5.7, 5.8, 5.9 and one test each of 5.3 and 5.5. The 9 old screen and component tests
that were under `src/presentation/` were removed without waiting for it (team decision, 2026-12-09), so
`src/` holds no test file and, until section 5 is written, only the account, welcome, home, settings, match and ranking screens are rendered in a test.

---

## 1. Unit, domain

Fakes only for randomness, seeds and the clock. Every suite plays a real match through its variant factory.
Implemented: the Testing APIs are in `tests/support/api/` and their Object Mothers in
`tests/support/mothers/`.

### 1.1 Generic engine

`tests/unit/domain/engine.test.ts` · `EngineTestAPI` · played with the fake variant, so it proves the
engine depends on no real variant (TST-03, ENG-01, ENG-04, FUN-03, FUN-08)

Playing

- [x] `should_start_with_the_initial_score_of_the_variant_when_the_match_starts`
- [x] `should_update_the_board_and_the_score_when_a_move_is_accepted`
- [x] `should_keep_the_board_and_the_score_when_a_move_is_rejected`
- [x] `should_announce_what_happened_in_the_turn_when_a_move_is_accepted`
- [x] `should_announce_nothing_when_a_move_is_rejected`
- [x] `should_announce_the_victory_when_a_move_wins_the_match`
- [x] `should_announce_the_defeat_when_a_move_loses_the_match`
- [x] `should_reject_every_move_when_the_match_is_over`
- [x] `should_reject_every_move_when_the_match_starts_with_no_move_left`
- [x] `should_report_the_final_result_when_the_match_is_closed`

Undo and redo

- [x] `should_return_to_the_board_and_score_before_the_move_when_it_is_undone`
- [x] `should_return_to_the_board_and_score_after_the_move_when_it_is_redone`
- [x] `should_have_nothing_to_undo_when_no_move_was_played`
- [x] `should_have_nothing_to_undo_when_the_only_move_was_rejected`
- [x] `should_have_nothing_to_redo_when_nothing_was_undone`
- [x] `should_forget_the_redo_when_a_new_move_is_played`
- [x] `should_undo_no_further_than_the_limit_when_the_variant_has_one`
- [x] `should_undo_every_move_when_the_variant_has_no_limit`
- [x] `should_never_undo_when_the_variant_does_not_allow_it`
- [x] **each** `should_not_undo_the_last_move_when_it_$ended_the_match` — cases: won, lost

### 1.2 Hexa Lines

`tests/unit/domain/hexa-lines.test.ts` · `HexaLinesTestAPI` (LIN-01 to LIN-08, FUN-04, FUN-06, ENG-09)

Start

- [x] `should_start_on_an_empty_board_of_radius_4_with_a_tray_of_3_pieces_when_the_match_starts`
- [x] `should_offer_only_pieces_of_1_to_5_cells_when_trays_are_dealt`
- [x] `should_deal_the_same_trays_when_the_match_starts_from_the_same_seed`

Placing a piece

- [x] `should_fill_the_cells_of_the_piece_and_empty_its_slot_when_the_piece_fits`
- [x] **each** `should_reject_the_move_when_the_piece_$reason` — cases: overlaps a filled cell, sticks out of
      the board, comes from a used slot
- [x] `should_keep_the_other_pieces_in_their_slots_when_a_piece_is_used`
- [x] `should_deal_a_new_tray_when_the_last_piece_is_used`

Clearing lines

- [x] **each** `should_clear_the_line_when_the_piece_completes_it_on_the_$axis_axis` — cases: the 3 axes
- [x] `should_clear_three_lines_when_piece_completes_all_axes`
- [x] `should_announce_the_colour_of_the_piece_and_the_cells_it_covers_when_a_piece_is_placed`
- [x] `should_announce_every_emptied_cell_once_when_the_lines_cleared_cross`
- [x] `should_clear_nothing_when_the_piece_completes_no_line`

End of match

- [x] `should_lose_when_no_piece_left_in_the_tray_fits`
- [x] `should_go_on_when_a_piece_of_the_tray_still_fits`
- [x] `should_have_nothing_to_undo_when_a_piece_was_placed`

Score

- [x] `should_score_one_point_per_cell_when_a_piece_is_placed`
- [x] `should_add_the_line_bonus_when_a_line_is_cleared`
- [x] `should_multiply_the_bonus_by_the_lines_squared_when_several_lines_are_cleared_at_once`
- [x] `should_multiply_the_bonus_by_the_streak_when_consecutive_turns_clear_lines`
- [x] `should_end_the_streak_when_a_turn_clears_nothing`
- [x] `should_apply_the_streak_multiplier_when_the_game_is_configured_with_one`
- [x] **each** `should_$be_the_better_match_when_scoring_$score_against_$other` — cases: higher, lower, tie

### 1.3 Hexa Fit

`tests/unit/domain/hexa-fit.test.ts` · `HexaFitTestAPI` (FIT-01 to FIT-06, FUN-06, FUN-08)

Level

- [x] `should_start_on_the_empty_figure_with_every_piece_on_offer_when_the_level_starts`
- [x] `should_refuse_to_start_when_no_level_is_given`
- [x] **each** `should_reject_the_level_when_$reason` — cases: the number is below 1, the figure repeats a
      cell, the figure is in two parts, the pieces cover less than the figure, two pieces share an id, a
      piece is in two parts, the par is fewer moves than pieces, the par has no time

Placing, removing and rotating

- [x] `should_cover_the_cells_when_the_piece_fits_inside_the_figure`
- [x] **each** `should_reject_placing_when_the_piece_$reason` — cases: sticks out of the figure, overlaps
      another piece, is already on the board, is not in the level
- [x] `should_free_the_cells_and_offer_the_piece_again_when_it_is_removed`
- [x] `should_reject_removing_when_the_piece_is_not_on_the_board`
- [x] `should_turn_the_piece_60_degrees_when_it_is_rotated`
- [x] `should_be_back_in_its_first_orientation_when_the_piece_is_rotated_six_times`
- [x] `should_fit_when_the_piece_is_rotated_into_the_orientation_the_figure_needs`
- [x] `should_reject_rotating_when_the_piece_is_on_the_board`

End of match

- [x] `should_win_when_the_figure_is_completely_covered`
- [x] `should_go_on_when_the_figure_is_not_covered_even_if_no_piece_fits`

Undo and redo

- [x] `should_undo_every_move_back_to_the_start_when_the_player_keeps_undoing`
- [x] `should_keep_the_undone_moves_in_the_count_when_the_player_undoes`
- [x] `should_place_the_piece_again_when_the_undone_move_is_redone`

Score

- [x] `should_count_every_move_and_score_nothing_when_the_figure_is_not_covered`
- [x] **each** `should_give_$stars_when_the_level_is_completed_$how` — cases: three stars within both pars,
      two stars meeting one par, one star past both pars
- [x] `should_complete_the_level_with_its_stars_and_score_when_the_figure_is_covered`
- [x] `should_keep_a_zero_score_when_the_match_is_left_unfinished`
- [x] **each** `should_$be_the_better_result_when_$case` — cases: more stars, same stars and higher score,
      a tie

### 1.4 Hexa Sort

`tests/unit/domain/hexa-sort.test.ts` · `HexaSortTestAPI` (SRT-01 to SRT-06, FUN-06)

Level

- [x] `should_start_on_an_empty_board_of_radius_2_offering_a_stack_of_the_level_colours_when_the_level_starts`
- [x] `should_refuse_to_start_when_no_level_is_given`
- [x] **each** `should_reject_the_level_when_$reason` — cases: the number is below 1, it has no goals, it has
      no colours, a colour repeats

Placing a stack

- [x] `should_put_the_offered_stack_on_the_cell_and_offer_a_new_one_when_the_cell_is_empty`
- [x] **each** `should_reject_the_move_when_the_cell_$reason` — cases: is taken, is off the board
- [x] `should_never_offer_a_stack_that_already_has_ten_tokens_of_one_colour_on_top_when_stacks_are_dealt`
- [x] `should_offer_the_same_stacks_when_the_level_starts_from_the_same_seed`

Transfer cascade

- [x] `should_move_the_top_tokens_to_the_neighbour_when_the_neighbour_has_more_of_that_colour`
- [x] `should_pull_the_neighbour_tokens_onto_the_placed_stack_when_the_placed_stack_has_more`
- [x] `should_move_the_placed_tokens_to_the_neighbour_when_both_have_as_many`
- [x] `should_move_only_the_top_tokens_of_the_colour_when_other_colours_lie_below`
- [x] `should_leave_the_cell_empty_when_all_its_tokens_are_transferred`
- [x] `should_keep_transferring_in_cascade_when_a_transfer_uncovers_another_match`
- [x] `should_announce_each_transfer_in_order_with_its_cells_when_a_cascade_transfers_twice`
- [x] `should_transfer_nothing_when_no_neighbour_shares_the_top_colour`

Goals

- [x] `should_remove_the_tokens_and_meet_a_goal_when_a_stack_reaches_ten_tokens_of_one_colour`
- [x] `should_announce_the_cell_of_the_stack_when_its_ten_tokens_on_top_are_removed`
- [x] `should_keep_the_tokens_below_when_the_ten_tokens_on_top_are_removed`
- [x] `should_go_on_in_cascade_when_the_removed_tokens_uncover_a_matching_colour`

End of match

- [x] `should_win_when_the_goals_of_the_level_are_met`
- [x] `should_lose_when_the_placed_stack_fills_the_board`
- [x] `should_go_on_when_a_cell_is_free_and_goals_are_missing`
- [x] `should_have_nothing_to_undo_when_a_stack_was_placed`

Score

- [x] `should_score_one_point_per_token_when_tokens_are_transferred`
- [x] `should_score_ten_points_per_token_when_tokens_are_removed`
- [x] `should_complete_the_level_with_its_score_when_the_goals_are_met`
- [x] **each** `should_$be_the_better_result_when_$case` — cases: completed against a higher score not
      completed, higher score when both are completed, a tie

### 1.5 Hexa Merge

`tests/unit/domain/hexa-merge.test.ts` · `HexaMergeTestAPI` (MRG-01 to MRG-09, FUN-04, FUN-06, FUN-08)

Start

- [x] `should_start_on_a_board_of_radius_2_with_two_tiles_when_the_match_starts`
- [x] `should_start_with_the_same_tiles_when_the_match_starts_from_the_same_seed`

Sliding

- [x] **each** `should_move_every_tile_to_the_edge_when_the_player_slides_$direction` — cases: the 6 directions
- [x] `should_reject_the_slide_when_it_changes_nothing`

Merging

- [x] `should_merge_two_equal_tiles_into_their_double_when_they_collide`
- [x] `should_keep_both_tiles_when_the_tiles_that_collide_are_different`
- [x] `should_announce_only_the_tile_that_changed_cell_when_a_slide_moves_one_of_two_tiles`
- [x] `should_announce_both_tiles_reaching_the_same_cell_when_they_merge`
- [x] `should_merge_the_two_tiles_nearest_the_edge_when_three_equal_tiles_collide`
- [x] `should_merge_each_tile_only_once_when_four_equal_tiles_collide`
- [x] `should_not_merge_a_tile_again_when_the_tile_a_merge_made_meets_its_equal` (added while implementing:
      four equal tiles give the same board with or without the rule, this case does not)

New tile

- [x] `should_drop_a_new_tile_on_an_empty_cell_when_a_slide_is_played`
- [x] **each** `should_drop_a_$value_when_the_draw_$falls` — cases: a 2, a 4
- [x] `should_drop_no_tile_when_the_slide_is_rejected`
- [x] `should_play_the_same_match_when_the_seed_and_the_slides_repeat`

End of match

- [x] `should_win_when_a_merge_makes_the_target_tile`
- [x] `should_win_at_another_tile_when_the_game_is_configured_with_another_target`
- [x] `should_lose_when_no_slide_changes_the_board`
- [x] `should_go_on_when_a_slide_can_still_change_the_board`

Score

- [x] `should_score_the_value_of_every_tile_a_merge_produces_when_a_slide_merges`
- [x] `should_score_nothing_when_a_slide_merges_nothing`
- [x] **each** `should_$be_the_better_match_when_scoring_$score_against_$other` — cases: higher, lower, tie

Undo

- [x] `should_return_to_the_board_and_score_before_the_slide_when_the_player_undoes`
- [x] `should_undo_only_one_slide_when_the_player_undoes_twice`

### 1.6 Progress

`tests/unit/domain/progress.test.ts` · `ProgressTestAPI`, on the progress models and the unlock rule of the
domain, with the results of Hexa Lines and Hexa Sort (ENG-06, FUN-02, FUN-04, FUN-09)

High score of the endless games

- [x] `should_have_no_high_score_when_the_player_has_never_played`
- [x] `should_keep_the_match_as_the_high_score_when_it_is_the_first_one`
- [x] `should_replace_the_high_score_when_the_new_match_is_better`
- [x] `should_keep_the_high_score_when_the_new_match_is_not_better`

Records of the level games

- [x] `should_have_no_level_records_when_the_player_has_never_played`
- [x] `should_add_the_record_when_the_level_is_played_for_the_first_time`
- [x] `should_replace_the_record_when_the_new_result_is_better`
- [x] `should_keep_the_record_when_the_new_result_is_not_better`
- [x] `should_list_the_levels_by_number_when_they_were_played_in_another_order`

Unlocking levels

- [x] `should_unlock_the_first_level_when_the_player_has_no_progress`
- [x] `should_unlock_the_next_level_when_the_previous_one_is_completed`
- [x] `should_keep_the_next_level_locked_when_the_previous_one_was_played_but_not_completed`
- [x] `should_keep_the_level_completed_when_it_was_completed_before`
- [x] `should_give_the_high_score_as_the_result_to_beat_when_a_match_of_an_endless_game_asks`
- [x] `should_give_the_record_of_its_own_level_as_the_result_to_beat_when_a_match_on_a_level_asks`
- [x] `should_give_nothing_to_beat_when_the_level_of_the_match_was_never_played`

---

## 2. Unit, application

Every use case is the `when…` of at least one test. Ports are fakes held by the Testing API; matches are
played with the fake variant, so no use case is tested per game. Implemented: a use case is asynchronous,
so every `when…` is awaited; `given…` and `then…` stay synchronous (`docs/TESTING.md`, section 5).

### 2.1 Playing a match

`tests/unit/application/playing-a-match.test.ts` · `MatchTestAPI` · `StartGameUseCase`, `ApplyMoveUseCase`,
`UndoMoveUseCase`, `RedoMoveUseCase` (FUN-03, FUN-08)

- [x] `should_start_a_new_match_of_the_game_when_no_level_is_given`
- [x] `should_start_the_match_of_the_level_when_a_level_is_given`
- [x] `should_announce_the_events_of_the_match_to_the_app_when_a_move_is_played`
- [x] `should_play_the_move_and_update_the_score_when_the_move_is_valid`
- [x] `should_reject_the_move_and_keep_the_match_when_the_move_is_invalid`
- [x] `should_take_back_the_last_move_when_the_player_undoes`
- [x] `should_leave_the_match_unchanged_when_the_game_has_no_undo`
- [x] `should_play_the_move_again_when_the_player_redoes`

### 2.2 Saving progress

`tests/unit/application/saving-progress.test.ts` · `StoredProgressTestAPI` · `SaveProgressUseCase`, with the
fake variant over an in-memory repository (FUN-04, FUN-09)

- [x] `should_store_the_result_of_the_match_when_the_game_was_never_played`
- [x] `should_replace_the_stored_best_when_the_new_match_is_better`
- [x] `should_keep_the_stored_best_when_the_new_match_is_not_better`
- [x] `should_return_exactly_the_result_it_stored_when_the_match_is_saved`
- [x] `should_give_the_stored_best_when_a_new_match_asks_for_the_best_result`
- [x] `should_give_no_best_result_when_the_game_was_never_played`

### 2.3 Syncing progress

`tests/unit/application/syncing-progress.test.ts` · `StoredProgressTestAPI` · `SyncProgressUseCase` (SPEC §10)

- [x] `should_send_the_progress_of_the_device_to_the_backend_when_syncing`
- [x] `should_keep_on_the_device_the_progress_the_backend_answers_when_syncing`
- [x] `should_keep_the_progress_of_the_device_unchanged_when_the_backend_is_unavailable`

### 2.4 Level selection

`tests/unit/application/level-selection.test.ts` · `LevelsTestAPI` · `GetLevelsUseCase` (FUN-02, FUN-05)

- [x] `should_list_every_level_of_the_game_with_its_state_for_the_player_when_levels_are_asked`
- [x] `should_list_only_the_first_level_unlocked_when_the_player_has_no_progress`
- [x] `should_apply_another_unlock_rule_when_the_game_is_given_one`
- [x] `should_give_the_best_result_of_each_level_played_when_levels_are_asked`

### 2.5 Account

`tests/unit/application/account.test.ts` · `AccountTestAPI` · `RegisterUseCase`, `LoginUseCase` (SPEC §10)

- [x] `should_sign_the_player_in_when_the_account_is_created`
- [x] `should_leave_the_player_signed_out_when_the_email_is_already_registered`
- [x] `should_sign_the_player_in_when_the_credentials_are_right`
- [x] `should_leave_the_player_signed_out_when_the_credentials_are_rejected`

### 2.6 Leaderboard

`tests/unit/application/leaderboard.test.ts` · `LeaderboardTestAPI` · `GetLeaderboardUseCase` (SPEC §10)

- [x] `should_return_the_ranking_of_the_game_when_no_level_is_given`
- [x] `should_return_the_ranking_of_the_level_when_a_level_is_given`
- [x] `should_return_no_more_entries_than_the_limit_when_a_limit_is_given`

### 2.7 Preferences

`tests/unit/application/preferences.test.ts` · `PreferencesTestAPI` · `GetPreferencesUseCase`,
`SavePreferencesUseCase` (FUN-10, FUN-11)

- [x] `should_use_the_language_of_the_device_and_sound_on_when_nothing_was_saved`
- [x] `should_remember_the_language_when_the_player_changes_it`
- [x] `should_remember_the_choice_and_mute_the_sound_when_the_player_turns_sound_off`

### 2.8 Aspects

`tests/unit/application/aspects.test.ts` · `AspectsTestAPI` · `AuthorizationDecorator`, `LoggingDecorator`
and `SyncAfterSaveDecorator` over a use case (AOP-01 to AOP-03)

- [x] `should_run_the_use_case_when_the_player_is_signed_in`
- [x] `should_refuse_without_running_the_use_case_when_the_player_is_not_signed_in`
- [x] `should_log_the_use_case_and_how_long_it_took_when_it_succeeds`
- [x] `should_log_the_failure_and_let_the_error_through_when_the_use_case_fails`
- [x] `should_never_log_the_password_or_the_token_when_the_player_signs_in`
- [x] `should_sync_the_game_in_the_background_when_a_signed_in_player_saves_a_match`
- [x] `should_not_sync_when_the_player_who_saves_a_match_is_not_signed_in`
- [x] `should_keep_the_saved_result_when_the_background_sync_fails`

The last three were added while implementing: `SyncAfterSaveDecorator` came after this plan was written.

### 2.9 Sound effects

`tests/unit/application/sound-effects.test.ts` · `SoundTestAPI` · `SoundEffectListener` (FUN-10)

- [x] `should_play_the_effect_of_the_event_when_the_event_has_one`
- [x] `should_play_nothing_when_the_event_has_no_effect`
- [x] **each** `should_play_the_sound_of_a_move_when_the_match_announces_%s` — with the app's own table; cases: a
      piece placed in Hexa Lines, a piece placed, removed and rotated in Hexa Fit, a stack placed in Hexa Sort, a
      slide in Hexa Merge

### 2.10 Signing out

`tests/unit/application/signing-out.test.ts` · `SigningOutTestAPI` · `SignOutUseCase` over real
`ResetProgressUseCase`s, with the fake variant (SPEC §10, FUN-09)

- [x] `should_leave_every_game_without_progress_and_sign_the_player_out_when_signing_out`
- [x] `should_keep_the_player_signed_in_when_the_progress_cannot_be_emptied`

---

## 3. Unit, presentation

Framework-free presentation logic. What needs a rendered screen is in section 5.

### 3.1 Match view model

`tests/unit/presentation/match-view-model.test.ts` · `MatchViewModelTestAPI` · `GameViewModel` (FUN-03, FUN-04,
FUN-07, FUN-09)

- [x] `should_show_the_new_board_when_the_player_makes_a_move`
- [x] `should_show_the_film_of_the_turn_from_the_board_before_it_when_the_player_makes_a_move`
- [x] `should_show_no_film_when_the_player_undoes_the_move`
- [x] `should_show_the_best_score_on_record_when_the_game_was_played_before`
- [x] `should_show_a_dash_as_the_best_score_when_the_game_was_never_played`
- [x] `should_show_the_score_of_the_match_as_the_best_when_the_match_ends_above_the_record`
- [x] `should_show_the_same_board_when_the_gesture_is_not_a_move`
- [x] `should_report_the_match_won_when_the_move_wins`
- [x] `should_report_the_match_lost_when_the_move_loses`
- [x] `should_save_the_progress_once_with_the_final_score_when_the_match_ends`
- [x] `should_not_save_the_progress_when_the_match_goes_on`
- [x] `should_save_the_score_when_the_player_leaves_a_match_without_a_level_while_playing`
- [x] **each** `should_not_save_when_the_player_leaves_after_having_%s` — cases: made no move, lost the match
- [x] `should_not_save_when_the_player_leaves_a_match_on_a_level`

### 3.2 Gestures of each game

`tests/unit/presentation/gestures.test.ts` · `GesturesTestAPI` · the gesture mapper of each variant (LIN-03,
FIT-02, FIT-03, FIT-05, SRT-02, MRG-02)

- [x] `should_place_the_piece_of_the_slot_on_the_cell_when_a_hexa_lines_piece_is_dropped`
- [x] `should_place_the_piece_on_the_cell_when_a_hexa_fit_piece_is_dropped`
- [x] `should_rotate_the_piece_when_an_offered_hexa_fit_piece_is_tapped`
- [x] `should_remove_the_piece_when_a_placed_hexa_fit_piece_is_tapped`
- [x] `should_place_the_offered_stack_on_the_cell_when_a_hexa_sort_stack_is_dropped`
- [x] **each** `should_slide_$direction_when_the_hexa_merge_swipe_points_near_$angle_degrees` — cases: the 6
      directions
- [x] `should_make_no_move_when_the_hexa_merge_swipe_is_too_short`
- [x] **each** `should_make_no_move_when_$game_receives_$gesture` — cases: Hexa Lines a swipe, Hexa Sort a
      swipe, Hexa Fit a tap on an empty cell

### 3.3 What the player sees

`tests/unit/presentation/match-view.test.ts` · `MatchViewTestAPI` · the presenter of each variant (FUN-03,
FUN-06)

- [x] `should_show_an_empty_slot_when_a_hexa_lines_piece_was_used`
- [x] `should_show_the_hollow_of_the_piece_in_its_slot_when_a_hexa_fit_piece_is_on_the_board`
- [x] `should_show_the_stars_when_a_hexa_fit_level_is_completed`
- [x] `should_show_the_tokens_of_a_stack_from_bottom_to_top_when_a_hexa_sort_cell_holds_a_stack`
- [x] `should_show_the_offered_stack_in_the_tray_when_a_hexa_sort_match_is_shown`
- [x] `should_show_the_size_of_its_top_run_on_the_offered_stack_when_a_hexa_sort_match_is_shown`
- [x] `should_show_the_tile_to_reach_when_a_hexa_merge_match_is_shown`
- [x] `should_show_the_tile_travelling_and_its_cell_empty_when_a_hexa_merge_slide_moved_it`
- [x] `should_show_the_run_travelling_before_the_other_stack_has_it_when_a_hexa_sort_run_was_transferred`
- [x] `should_show_the_run_leaving_the_board_in_a_second_frame_when_a_hexa_sort_run_was_removed`
- [x] `should_show_the_emptied_cells_leaving_and_the_rest_of_the_piece_in_place_when_a_hexa_lines_line_was_cleared`

---

## 4. Integration

Real adapters: SQLite in memory with the app's migrations, the HTTP gateways and the level source over a
fake network (`FakeFetch`), the bundled level files. They go through a Testing API where it reads better (the same
`StoredProgressTestAPI` words, wired on SQLite); where an adapter is simpler to call directly, the test does that.

### 4.1 Progress on the device

`tests/integration/progress-on-the-device.test.ts` · `SaveProgressUseCase` and `GetLevelsUseCase` on the
SQLite repositories (TST-08, TST-09, FUN-09)

- [x] `should_restore_the_best_hexa_lines_match_when_the_app_is_opened_again`
- [x] `should_restore_the_best_hexa_merge_match_when_the_app_is_opened_again`
- [x] `should_restore_the_hexa_fit_record_with_stars_moves_and_time_when_the_app_is_opened_again`
- [x] `should_restore_the_hexa_sort_record_when_the_app_is_opened_again`
- [x] `should_have_no_progress_when_the_game_was_never_played`
- [x] `should_keep_the_latest_progress_when_the_game_is_saved_twice`
- [x] `should_keep_each_game_apart_when_two_games_are_saved`
- [x] `should_unlock_level_2_when_the_app_is_opened_again_after_completing_level_1`
- [x] **each** `should_report_corrupt_progress_when_the_stored_data_$problem` — cases: is not readable, misses
      a field

### 4.2 Session on the device

`tests/integration/session-on-the-device.test.ts` · the session stores and a protected use case (SPEC §10,
AOP-02)

- [x] `should_keep_the_player_signed_in_when_the_app_is_opened_again`
- [x] `should_have_no_session_when_nobody_has_signed_in`
- [x] `should_have_no_session_when_the_player_signs_out`
- [x] **each** `should_have_no_session_when_the_stored_session_$problem` — cases: is not readable, misses
      its token
- [x] `should_have_no_session_when_the_player_signs_out_on_the_web_page` (added while implementing)
- [x] `should_keep_the_player_signed_in_when_the_web_page_is_reloaded`
- [x] `should_have_no_session_when_the_browser_has_no_storage`
- [x] `should_let_a_protected_action_run_when_the_app_is_opened_again_after_signing_in`

### 4.3 Backend

`tests/integration/backend.test.ts` · `HttpClient` and the three gateways over `FakeFetch` (SPEC §10). The
shape of each request and response belongs to the contract tests (section 6); this suite covers what the
app does with the answers.

Session and errors

- [x] `should_send_the_session_token_when_the_player_is_signed_in`
- [x] `should_send_no_token_when_nobody_is_signed_in`
- [x] `should_sign_the_player_out_when_the_backend_says_the_session_expired`
- [x] `should_keep_the_player_signed_in_when_the_backend_refuses_for_another_reason`
- [x] `should_report_the_error_code_and_message_when_the_backend_answers_an_error`
- [x] **each** `should_report_an_unexpected_response_when_$problem` — cases: an error is not in the agreed
      shape, a success is not JSON, a success breaks its schema
- [x] `should_report_a_network_error_when_the_network_fails`
- [x] `should_report_a_network_error_when_the_backend_does_not_answer_in_time`
- [x] **each** `should_refuse_to_start_when_the_backend_address_is_$missing` — cases: not configured, blank
- [x] `should_read_the_backend_address_without_its_last_slashes_when_it_is_configured` (added while
      implementing)

Account

- [x] `should_report_invalid_account_data_with_the_backend_message_when_a_field_breaks_its_rules`
- [x] `should_report_invalid_credentials_when_the_backend_rejects_them`
- [x] **each** `should_give_the_session_the_backend_answers_when_the_player_%s` — cases: registers, signs in
      (added while implementing)
- [x] **each** `should_report_the_account_as_already_registered_when_the_backend_answers_%s` — cases:
      `EMAIL_TAKEN`, `USERNAME_TAKEN` (added while implementing)

Progress and leaderboard

- [x] **each** `should_keep_the_progress_the_backend_merged_when_$game_is_synced` — cases: the 4 games
- [x] **each** `should_send_the_progress_of_the_device_as_the_backend_reads_it_when_$game_is_synced` — cases:
      the 4 games (added while implementing: the contract of section 6 holds one sync of an endless game
      and one of a level game, this test every game)
- [x] `should_have_no_high_score_when_the_backend_answers_zero`
- [x] `should_keep_the_game_of_the_request_when_the_backend_answers_with_another`
- [x] `should_return_the_ranked_entries_when_the_backend_answers_a_leaderboard`

### 4.4 Bundled levels

`tests/integration/bundled-levels.test.ts` · the level files of `assets/levels/`, the ones the app falls back
to, through the decoders and the level repository (FIT-01, FIT-07, SRT-07, FUN-05)

- [x] `should_load_at_least_15_hexa_fit_levels_when_the_level_files_are_read`
- [x] `should_load_at_least_10_hexa_sort_levels_when_the_level_files_are_read`
- [x] `should_identify_each_level_as_the_backend_does_when_the_level_files_are_read`
- [x] `should_list_the_levels_by_number_when_the_files_come_in_any_order`
- [x] `should_list_no_levels_when_the_game_has_no_level_files`
- [x] `should_list_no_levels_when_the_levels_of_a_game_are_asked_for_another_game` (added while implementing)
- [x] `should_find_no_level_when_the_number_asked_has_no_level_file` (added while implementing)
- [x] `should_have_a_solution_when_any_hexa_fit_level_is_checked`
- [x] `should_grow_in_figure_size_when_the_hexa_fit_level_number_grows`
- [x] `should_grow_in_colours_and_goals_when_the_hexa_sort_level_number_grows`
- [x] `should_start_a_match_when_any_bundled_level_is_chosen`
- [x] **each** `should_reject_the_level_file_when_$game_data_breaks_the_rules_of_a_level` — cases: Hexa Fit,
      Hexa Sort
- [x] **each** `should_reject_the_level_file_when_it_$problem` — cases: has a field of the wrong kind, is
      not a level at all (added while implementing)
- [x] `should_reject_the_level_files_when_two_of_them_have_the_same_number` (added while implementing)

### 4.5 Levels from the backend

`tests/integration/levels-from-the-backend.test.ts` · the level source of the app (backend, kept in memory,
bundled files as fallback) over `FakeFetch`, with the real decoders (FUN-05, SPEC §10)

- [x] `should_list_the_levels_of_the_backend_when_it_answers`
- [x] `should_read_a_level_of_the_backend_like_its_bundled_file_when_both_hold_the_same_level`
- [x] **each** `should_list_the_bundled_levels_when_the_backend_$problem` — cases: answers an error, cannot
      be reached, has no levels for the game, answers off the contract
- [x] `should_list_the_bundled_levels_when_the_backend_does_not_answer_within_4_seconds` (its own test: it
      needs fake timers)
- [x] `should_list_the_bundled_levels_when_no_backend_is_configured`
- [x] `should_download_the_levels_once_when_the_level_screen_and_the_match_read_them`
- [x] `should_ask_the_backend_again_when_the_last_download_failed`
- [x] `should_reject_the_levels_when_a_level_of_the_backend_breaks_the_rules_of_a_level`

### 4.6 App wiring

`tests/integration/app-wiring.test.ts` · the composition root of `src/main/` (AOP-05, FUN-03)

- [x] `should_start_a_match_when_any_registered_game_is_chosen`
- [x] `should_offer_levels_only_in_the_level_games_when_the_ranking_asks_for_them`
- [x] `should_save_with_the_use_case_of_the_game_played_when_several_games_are_registered`
- [x] `should_reject_the_request_when_the_game_is_not_registered`
- [x] `should_refuse_to_sync_and_log_it_when_the_player_is_not_signed_in`
- [x] `should_keep_the_session_in_the_browser_when_the_app_runs_on_web`
- [x] **each** `should_keep_the_session_encrypted_on_the_device_when_the_app_runs_on_%s` — cases: android,
      ios (added while implementing)
- [x] `should_wait_for_the_ranking_when_the_backend_takes_50_seconds_to_wake_up`

### 4.7 Seeded random generator

`tests/integration/seeded-random.test.ts` · `CounterBasedRandom`, the variant factories on it and the seed
configured for the app (MRG-08)

- [x] `should_draw_the_same_value_when_the_seed_and_the_draw_repeat`
- [x] `should_draw_different_sequences_when_the_seeds_differ`
- [x] `should_spread_the_values_evenly_between_0_and_1_when_drawing_many`
- [x] **each** `should_start_the_same_match_of_%s_when_the_seed_repeats` — cases: Hexa Lines, Hexa Merge,
      Hexa Sort (added while implementing)
- [x] **each** `should_play_the_same_match_of_%s_when_the_seed_and_the_moves_repeat` — cases: Hexa Lines,
      Hexa Merge, Hexa Sort (added while implementing)
- [x] **each** `should_start_another_match_of_%s_when_the_seed_changes` — cases: Hexa Lines, Hexa Merge,
      Hexa Sort (added while implementing)
- [x] `should_give_every_match_the_configured_seed_when_a_seed_is_configured` (added while implementing)
- [x] **each** `should_leave_the_seed_to_the_app_when_the_configured_one_is_%s` — cases: missing, empty,
      not a number, negative, a fraction, over 32 bits (added while implementing)

### 4.8 Sound on the device

`tests/integration/sound-on-the-device.test.ts` · `ExpoSoundPlayer` over a fake device player (FUN-10)

- [x] `should_start_the_effect_only_once_it_is_rewound_when_the_effect_plays`

---

## 5. UI

Rendered screens, driven the way the player drives them and found by text or role. `AppTestAPI` hides
`@testing-library/react-native`, the router, i18n and the gesture root. Screens are rendered with the fake
variant, so no screen is tested per game.

### 5.1 Home

`tests/ui/home.test.tsx` (FUN-01)

- [ ] `should_show_the_name_of_the_suite_and_every_game_when_the_app_opens`
- [ ] `should_open_level_selection_when_a_game_with_levels_is_chosen`
- [ ] `should_open_the_match_when_an_endless_game_is_chosen`
- [ ] `should_open_settings_when_settings_is_pressed`

### 5.2 Level selection

`tests/ui/level-selection.test.tsx` (FUN-02)

- [ ] `should_show_how_many_levels_are_completed_when_the_levels_are_listed`
- [ ] `should_open_the_match_of_the_level_when_an_unlocked_level_is_pressed`
- [ ] `should_stay_on_level_selection_when_a_locked_level_is_pressed`
- [x] `should_show_the_stars_earned_and_the_best_score_when_a_level_is_completed`

### 5.3 Match

`tests/ui/match.test.tsx` · `AppTestAPI` (TST-10, FUN-03, FUN-04, FUN-08, FUN-09)

- [ ] `should_show_the_board_the_tray_and_the_score_when_the_match_starts`
- [ ] `should_place_the_piece_when_it_is_dragged_from_the_tray_onto_the_board`
- [ ] `should_leave_the_piece_in_the_tray_when_it_is_touched_without_moving`
- [ ] `should_offer_undo_and_redo_only_when_there_is_a_move_to_undo_or_redo`
- [x] `should_save_the_unfinished_match_when_the_match_screen_closes`
- [x] `should_ask_whether_to_leave_when_the_player_goes_back_during_the_match`
- [x] `should_stay_in_the_match_when_the_player_chooses_to_keep_playing`
- [x] `should_be_out_of_the_match_when_the_player_confirms_leaving`
- [x] `should_keep_redo_in_its_place_disabled_when_only_undo_is_possible`
- [x] `should_fit_the_board_and_the_pieces_in_the_room_when_the_screen_is_short`

### 5.4 End of match

`tests/ui/end-of-match.test.tsx` (FUN-07)

- [ ] `should_show_the_victory_with_the_score_when_the_match_is_won`
- [ ] `should_start_the_next_level_when_next_level_is_pressed`
- [ ] `should_start_a_new_match_when_new_match_is_pressed`
- [ ] `should_show_the_defeat_when_the_match_is_lost`
- [ ] `should_restart_the_same_level_when_retry_is_pressed`

### 5.5 Settings

`tests/ui/settings.test.tsx` · `AppTestAPI` (FUN-10, FUN-11, SPEC §10)

- [ ] **each** `should_show_the_texts_in_$language_when_$language_is_chosen` — cases: English, Spanish
- [ ] `should_remember_sound_off_when_the_sound_switch_is_turned_off`
- [x] `should_empty_the_progress_on_the_device_and_show_the_welcome_when_the_player_signs_out`

### 5.6 Navigation

`tests/ui/navigation.test.tsx` · whole journeys across screens (TST-11)

- [ ] `should_reach_the_victory_screen_when_the_player_goes_from_home_through_level_selection_and_wins`
- [ ] `should_reach_the_defeat_screen_when_the_player_goes_from_home_into_an_endless_match_and_loses`
- [ ] `should_be_back_on_home_when_the_player_leaves_the_match`

### 5.7 Account

`tests/ui/account.test.tsx` · `AppTestAPI` (TST-10, SPEC §10)

- [x] `should_ask_for_the_email_without_calling_the_backend_when_a_username_is_typed_instead`
- [x] `should_ask_for_a_longer_password_without_calling_the_backend_when_it_has_fewer_than_8_characters`
- [x] `should_say_the_passwords_differ_without_calling_the_backend_when_the_second_one_is_not_the_first`
- [x] `should_create_the_account_when_the_password_is_typed_twice_the_same`

### 5.8 Welcome

`tests/ui/welcome.test.tsx` · `AppTestAPI` (FUN-01, TST-11)

- [x] `should_show_the_welcome_when_the_app_opens_without_a_session`
- [x] `should_show_the_games_when_the_player_plays_as_guest`
- [x] `should_return_to_the_welcome_when_the_player_signs_out`

### 5.9 Ranking

`tests/ui/ranking.test.tsx` · `RankingTestAPI` (SPEC §10, TST-10, TST-11, FUN-11)

- [x] `should_show_the_podium_and_the_list_when_the_game_has_a_ranking`
- [x] `should_show_only_the_players_there_are_when_fewer_than_three_are_ranked`
- [x] `should_stop_at_the_twentieth_player_when_more_are_ranked`
- [x] `should_show_the_ranking_of_the_other_game_when_its_tab_is_pressed`
- [x] `should_keep_the_ranking_of_the_chosen_game_when_an_earlier_answer_arrives_late`
- [x] `should_explain_the_wait_when_the_ranking_is_loading`
- [x] `should_say_nobody_is_ranked_when_the_ranking_is_empty`
- [x] `should_open_the_account_when_a_player_without_a_session_asks_to_sign_in`
- [x] `should_ask_to_sign_in_when_the_session_has_expired`
- [x] `should_say_there_is_no_connection_when_the_network_fails`
- [x] `should_show_the_ranking_when_the_player_retries_after_a_network_error`
- [x] `should_show_the_texts_in_spanish_when_the_app_is_in_spanish`
- [x] `should_open_the_ranking_when_its_button_is_pressed_on_home`
- [x] `should_offer_the_whole_game_and_each_level_when_the_game_has_levels`
- [x] `should_show_the_ranking_of_the_level_when_its_chip_is_pressed`
- [x] `should_show_the_ranking_of_the_game_again_when_overall_is_pressed`
- [x] `should_return_to_overall_when_the_player_changes_game`
- [x] **each** `should_not_offer_levels_in_%s_when_the_game_has_none` — cases: Lines, Merge
- [x] `should_say_nobody_is_ranked_when_the_level_has_no_players`
- [x] `should_keep_the_ranking_of_the_chosen_level_when_an_earlier_answer_arrives_late`
- [x] `should_show_the_ranking_of_the_level_when_the_player_retries_after_a_network_error`
- [x] `should_still_show_the_ranking_of_the_game_when_its_levels_cannot_be_loaded`
- [x] `should_name_the_levels_in_spanish_when_the_app_is_in_spanish`

---

## 6. Contract

`tests/contract/api.pact.test.ts` · one Pact interaction per call the app makes; the generated contract is
what `UCAB-hexablock-api` verifies (TST-12, SPEC §10). Written with the Pact DSL, not with a Testing API.

Implemented: each test describes the request and the answer, then makes the call with the app's own gateway
against Pact's mock of the backend, and asserts on what the app gets out of the answer. Running the suite
writes `pacts/hexablock-game-hexablock-api.json` (Pact specification 4), which is committed. The provider
side, where `UCAB-hexablock-api` verifies that file with a handler for each provider state, is not written
yet. Each line below is the description of its interaction (`uponReceiving`); the test that holds it is
named `should_…_when_…`.

- [x] Register: the account is created and a session comes back
- [x] Register: a field breaks its rules
- [x] Register: the email is already registered
- [x] Log in: the credentials are right
- [x] Log in: the credentials are rejected
- [x] Sync progress: an endless game (high score)
- [x] Sync progress: a level game (one record per level)
- [x] Sync progress: no session
- [x] Leaderboard: of a game
- [x] Leaderboard: of a level
- [x] Levels: of Hexa Fit, each with the figure, the pieces and the par its level reads
- [x] Levels: of Hexa Sort, each with the goals and the colours its level reads
- [x] Levels: a game that has no levels yet (an empty list)
- [x] Levels: an unknown game (`GAME_NOT_FOUND`)

The app only reads the list (`GET /games/{gameId}/levels`, public, no session needed). It never asks for one
level by number and never saves a level, so those two calls of the API have no consumer interaction.

---

## 7. Architecture

They scan the source files, so they do not go through a Testing API. The first two exist and stay as they are.

### 7.1 Dependency rule

`tests/architecture/dependency-rule.test.ts`

- [x] `should_report_violation_when_domain_imports_application`
- [x] `should_report_violation_when_application_imports_infrastructure_relatively`
- [x] `should_report_violation_when_domain_imports_a_framework`
- [x] `should_report_violation_when_application_requires_drizzle`
- [x] `should_accept_imports_when_they_point_inward`
- [x] `should_find_no_violations_when_scanning_the_real_src_directory`

### 7.2 Single entry point

`tests/architecture/single-entry-point.test.ts`

- [x] `should_report_a_bypass_when_an_engine_is_built_outside_the_engine_module`
- [x] `should_report_a_bypass_when_an_undoable_match_is_built_outside_the_engine_module`
- [x] **each** `should_report_a_bypass_when_an_engine_internal_is_imported`
- [x] `should_accept_the_engine_module_building_and_wiring_its_own_parts`
- [x] `should_find_no_bypass_when_scanning_the_real_src_directory`

### 7.3 Test separation

`tests/architecture/test-separation.test.ts` · new (`docs/TESTING.md`, section 10)

- [x] `should_find_no_test_file_when_scanning_the_src_directory`
- [x] `should_find_no_import_of_the_tests_folder_when_scanning_the_src_directory`
- [x] `should_find_only_testing_api_imports_and_no_assertions_when_scanning_the_unit_and_ui_tests`

Added while implementing, in the style of the other two suites, so each check is seen catching what it is
for:

- [x] `should_report_the_file_when_a_test_is_next_to_the_code`
- [x] **each** `should_report_the_import_when_production_code_imports_%s` — cases: with the `@tests` alias,
      with a relative path
- [x] `should_accept_the_imports_when_production_code_imports_only_production_code`
- [x] **each** `should_report_the_test_when_a_unit_test_$breach` — cases: imports production code, imports
      a fake, imports an Object Mother, asserts by itself, makes a mock, mocks a module
- [x] `should_accept_the_test_when_it_imports_only_its_testing_api`
- [x] `should_accept_the_test_when_it_is_an_integration_test_that_calls_the_adapters`

The first check has no exception: `src/` holds no test file, and Jest's `roots` is `tests/` alone, so a test
added next to the code would not run and this suite fails on it.

---

## 8. What has no suite, and what covers it

| Not tested on its own | Covered by |
| --- | --- |
| `HexCoord`, `HexDirection`, `HexBoard`, `HexagonShape`, `FigureShape`, `Piece` | 1.2 (lines on the 3 axes, fitting), 1.3 (figures, rotation), 1.5 (the 6 directions) |
| `Tray`, `RandomPieceSource`, `TrayDealer` | 1.2 (trays), 1.5 (new tiles) |
| `FixedPieceSource` | Nothing: no variant uses it (Hexa Fit reads its pieces from the level) |
| Guards of the value objects (`HexCoord` with decimals, an empty `Piece`, a cell outside the `HexBoard`, an empty or unweighted random catalogue, a stack too tall for its runs) | Nothing: the rules check before a match reaches them, and only a wrong game configuration would (decided while implementing section 1) |
| `ColorStack`, `TransferCascade`, `RandomStackSource` | 1.4 |
| `LineSlider` | 1.5 |
| `GameEventBus`, the event classes | 1.1 and every variant suite, through what the match announces |
| Scoring policies, rules classes, variant factories, level builders | The suite of their variant, through a real match |
| `FakeVariantFactory` and the other fakes | They are test code |
| Stats schemas, `JsonProgressSerializer`, progress table | 4.1, through save and restore |
| Progress mappers, stats codecs | 4.3, through syncing each game |
| Level decoders, `ConfiguredLevelRepository`, `BundledLevelSource` | 4.4 |
| `HttpLevelSource`, `FallbackLevelSource`, `CachedLevelSource` | 4.5 and the contract tests |
| `SystemClock`, `MathRandomSeedSource`, `ConsoleLogger` | Nothing: wrappers of the platform with no rule of their own |
| `database()` of `src/main/database.ts` (opening expo-sqlite and running the migrations) | Nothing: its test needed `jest.mock`. The migrations themselves run in every test that uses `tests/support/doubles/in-memory-database.ts` |
| `KvPreferencesRepository`, `ExpoSoundPlayer`, `startApp()` | Nothing yet: they had no test before either; section 5.5 reaches the preferences through the settings screen |
| `HexLayout`, `PieceDrag`, board and tray components | 5.3, through dragging a piece onto the board. Nothing until 5.3 is written: their old tests were removed |
| `Language`, i18n resources | 5.5. Nothing until 5.5 is written: its old test was removed |
