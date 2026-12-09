import { HexBoard } from '@/domain/hex/hex-board';
import { HexCoord } from '@/domain/hex/hex-coord';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import { LevelState } from '@/domain/progress/level-state';
import { Difficulty } from '@/domain/levels/difficulty';
import { ColorStack } from '@/domain/variants/hexa-sort/color-stack';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';

import { SortPresenter } from './sort-presenter';

const stats = new SortStats(1, LevelState.Unlocked, 0);

function stateWith(board: HexBoard<ColorStack>, offered: ColorStack, goalsMet = 0): SortState {
  return new SortState(board, 0, offered, { seed: 1, draw: 0 }, goalsMet);
}

describe('SortPresenter', () => {
  it('should_show_every_token_colour_bottom_to_top_when_cell_holds_a_stack', () => {
    // Arrange
    const board = HexBoard.empty<ColorStack>(new HexagonShape(1));
    board.set(HexCoord.of(1, 0), ColorStack.of(['red', 'red', 'blue']));
    const presenter = new SortPresenter();

    // Act
    const view = presenter.present(stateWith(board, ColorStack.of(['green'])), stats);

    // Assert
    const layers = view.cells.find((c) => c.coord.equals(HexCoord.of(1, 0)))?.layers;
    expect(layers).toHaveLength(3);
    expect(layers?.[0]).toBe(layers?.[1]);
    expect(layers?.[2]).not.toBe(layers?.[0]);
    expect(view.cells.find((c) => c.coord.equals(HexCoord.of(1, 0)))?.color).toBe(layers?.[2]);
  });

  it('should_offer_stack_in_slot_zero_when_state_has_an_offered_stack', () => {
    // Arrange
    const board = HexBoard.empty<ColorStack>(new HexagonShape(1));
    board.set(HexCoord.of(0, 0), ColorStack.of(['yellow', 'purple']));
    const presenter = new SortPresenter();

    // Act
    const view = presenter.present(stateWith(board, ColorStack.of(['yellow', 'purple'])), stats);

    // Assert
    const placed = view.cells.find((c) => c.coord.equals(HexCoord.of(0, 0)));
    expect(view.pieces).toHaveLength(1);
    expect(view.pieces[0]?.cells).toEqual([HexCoord.of(0, 0)]);
    expect(view.pieces[0]?.layers).toEqual(placed?.layers);
  });

  it('should_label_top_run_and_report_goal_progress_when_level_is_given', () => {
    // Arrange
    const board = HexBoard.empty<ColorStack>(new HexagonShape(1));
    board.set(HexCoord.of(1, 0), ColorStack.of(['red', 'blue', 'blue']));
    const level: SortLevel = {
      id: 'hexa-sort-1',
      gameId: 'hexa-sort',
      number: 1,
      difficulty: Difficulty.Easy,
      goals: 5,
      colors: ['red', 'blue'],
    };
    const presenter = new SortPresenter();

    // Act
    const view = presenter.present(stateWith(board, ColorStack.of(['green']), 3), stats, level);

    // Assert
    expect(view.cells.find((c) => c.coord.equals(HexCoord.of(1, 0)))?.label).toBe('2');
    expect(view.progress).toEqual({ label: 'match.goals', current: 3, target: 5 });
  });
});
