import { IMergeable } from './mergeable';
import { LineSlider } from './line-slider';

/** Test double: a cell that merges with an equal one into their sum, standing in for any variant's cell. */
class Tile implements IMergeable<Tile> {
  constructor(readonly value: number) {}

  canMergeWith(other: Tile): boolean {
    return other.value === this.value;
  }

  mergeWith(other: Tile): Tile {
    return new Tile(this.value + other.value);
  }
}

const line = (...values: (number | null)[]) =>
  values.map((v) => (v === null ? undefined : new Tile(v)));
const values = (cells: readonly (Tile | undefined)[]) => cells.map((c) => c?.value ?? null);

describe('LineSlider', () => {
  it('should_push_tiles_to_the_edge_when_there_are_gaps', () => {
    // Arrange
    const cells = line(null, 2, null, 4);

    // Act
    const result = new LineSlider<Tile>().slide(cells);

    // Assert
    expect(values(result.cells)).toEqual([2, 4, null, null]);
    expect(result.merged).toEqual([]);
    expect(result.changed).toBe(true);
  });

  it('should_merge_two_equal_tiles_when_they_collide', () => {
    // Arrange
    const cells = line(2, null, 2);

    // Act
    const result = new LineSlider<Tile>().slide(cells);

    // Assert
    expect(values(result.cells)).toEqual([4, null, null]);
    expect(values(result.merged)).toEqual([4]);
  });

  it('should_merge_the_tiles_nearest_the_edge_when_three_equal_tiles_collide', () => {
    // Arrange
    const cells = line(2, 2, 2);

    // Act
    const result = new LineSlider<Tile>().slide(cells);

    // Assert
    expect(values(result.cells)).toEqual([4, 2, null]);
  });

  it('should_merge_each_tile_once_when_four_equal_tiles_collide', () => {
    // Arrange
    const cells = line(2, 2, 2, 2);

    // Act
    const result = new LineSlider<Tile>().slide(cells);

    // Assert
    expect(values(result.cells)).toEqual([4, 4, null, null]);
    expect(values(result.merged)).toEqual([4, 4]);
  });

  it('should_report_no_change_when_no_tile_can_move', () => {
    // Arrange
    const cells = line(2, 4, null);

    // Act
    const result = new LineSlider<Tile>().slide(cells);

    // Assert
    expect(values(result.cells)).toEqual([2, 4, null]);
    expect(result.changed).toBe(false);
  });
});
