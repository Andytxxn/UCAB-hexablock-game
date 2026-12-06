import { Difficulty } from '../../levels/difficulty';
import { InvalidLevelError } from '../../levels/invalid-level-error';
import { FitLevelBuilder } from './fit-level-builder';
import { HEXA_FIT } from './hexa-fit-id';

type Cells = [number, number][];
const rhombus: Cells = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];
const domino: Cells = [
  [0, 0],
  [1, 0],
];

/** A valid level: a rhombus and two dominoes. Each test changes one part. */
const valid = () =>
  new FitLevelBuilder()
    .level('hexa-fit-01', 1, Difficulty.Easy)
    .figure(rhombus)
    .piece('a', domino)
    .piece('b', domino)
    .par(2, 30);

describe('FitLevelBuilder', () => {
  it('should_build_the_level_when_every_invariant_holds', () => {
    // Act
    const level = valid().build();

    // Assert
    expect(level).toEqual({
      id: 'hexa-fit-01',
      gameId: HEXA_FIT,
      number: 1,
      difficulty: Difficulty.Easy,
      figure: rhombus,
      pieces: [
        { id: 'a', cells: domino },
        { id: 'b', cells: domino },
      ],
      parMoves: 2,
      parSeconds: 30,
    });
  });

  it.each<{ name: string; change: (b: FitLevelBuilder) => FitLevelBuilder }>([
    { name: 'the_number_is_below_1', change: (b) => b.level('x', 0, Difficulty.Easy) },
    { name: 'the_figure_repeats_a_cell', change: (b) => b.figure([...rhombus, [0, 0]]) },
    {
      name: 'the_figure_is_in_two_parts',
      change: (b) =>
        b.figure([
          [0, 0],
          [1, 0],
          [3, 0],
          [4, 0],
        ]),
    },
    { name: 'the_pieces_cover_less_than_the_figure', change: (b) => b.piece('c', [[0, 0]]) },
    {
      name: 'two_pieces_share_an_id',
      change: () =>
        new FitLevelBuilder()
          .level('x', 1, Difficulty.Easy)
          .figure(rhombus)
          .piece('a', domino)
          .piece('a', domino)
          .par(2, 30),
    },
    {
      name: 'a_piece_is_in_two_parts',
      change: () =>
        new FitLevelBuilder()
          .level('x', 1, Difficulty.Easy)
          .figure(rhombus)
          .piece('a', [
            [0, 0],
            [2, 0],
          ])
          .piece('b', domino)
          .par(2, 30),
    },
    { name: 'the_par_is_fewer_moves_than_pieces', change: (b) => b.par(1, 30) },
    { name: 'the_par_has_no_time', change: (b) => b.par(2, 0) },
  ])('should_reject_the_level_when_$name', ({ change }) => {
    // Act
    const build = () => change(valid()).build();

    // Assert
    expect(build).toThrow(InvalidLevelError);
  });
});
