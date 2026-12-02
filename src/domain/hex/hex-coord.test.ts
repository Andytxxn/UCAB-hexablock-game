import { HexCoord } from './hex-coord';
import { HexDirection } from './hex-direction';

describe('HexCoord', () => {
  it.each([
    { q: 0.5, r: 0 },
    { q: 0, r: Number.NaN },
  ])('should_throw_when_a_component_is_not_an_integer ($q, $r)', ({ q, r }) => {
    // Arrange
    const components = { q, r };

    // Act
    const create = () => HexCoord.of(components.q, components.r);

    // Assert
    expect(create).toThrow(RangeError);
  });

  it('should_be_equal_when_both_components_match', () => {
    // Arrange
    const a = HexCoord.of(2, -1);

    // Act
    const equal = a.equals(HexCoord.of(2, -1));

    // Assert
    expect(equal).toBe(true);
  });

  it('should_not_be_equal_when_a_component_differs', () => {
    // Arrange
    const a = HexCoord.of(2, -1);

    // Act
    const equal = a.equals(HexCoord.of(-1, 2));

    // Assert
    expect(equal).toBe(false);
  });
});

describe('HexCoord geometry', () => {
  it('should_step_one_cell_when_moving_to_a_neighbor', () => {
    // Arrange
    const c = HexCoord.of(2, -1);

    // Act
    const next = c.neighbor(HexDirection.NorthEast);

    // Assert
    expect(next).toEqual(HexCoord.of(3, -2));
  });

  it('should_have_six_distinct_neighbors_at_distance_one', () => {
    // Arrange
    const c = HexCoord.of(1, 1);

    // Act
    const neighbors = c.neighbors();

    // Assert
    expect(new Set(neighbors.map((n) => n.key)).size).toBe(6);
    expect(neighbors.every((n) => n.distanceTo(c) === 1)).toBe(true);
  });

  it.each([
    { to: HexCoord.of(0, 0), distance: 0 },
    { to: HexCoord.of(3, 0), distance: 3 },
    { to: HexCoord.of(2, -4), distance: 4 },
    { to: HexCoord.of(-2, 1), distance: 2 },
  ])(
    'should_count_the_steps_between_two_cells_when_measuring_distance (to $to.q,$to.r)',
    ({ to, distance }) => {
      // Arrange
      const origin = HexCoord.of(0, 0);

      // Act
      const measured = origin.distanceTo(to);

      // Assert
      expect(measured).toBe(distance);
    },
  );

  it('should_turn_each_direction_into_the_next_when_rotating_60_degrees', () => {
    // Arrange
    const steps = HexDirection.ALL.map((d) => HexCoord.of(0, 0).neighbor(d));

    // Act
    const rotated = steps.map((c) => c.rotate60());

    // Assert
    expect(rotated).toEqual([...steps.slice(1), steps[0]]);
  });

  it.each([0, 6, -6, 12])(
    'should_return_the_same_cell_when_rotating_a_full_turn (%i steps)',
    (steps) => {
      // Arrange
      const c = HexCoord.of(3, -1);

      // Act
      const rotated = c.rotate60(steps);

      // Assert
      expect(rotated).toEqual(c);
    },
  );

  it('should_undo_a_rotation_when_rotating_back', () => {
    // Arrange
    const c = HexCoord.of(3, -1);

    // Act
    const back = c.rotate60(2).rotate60(-2);

    // Assert
    expect(back).toEqual(c);
  });
});
