import { Difficulty } from '@/domain/levels/difficulty';
import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';

import { FitLevelDecoder } from './fit-level-decoder';
import { SortLevelDecoder } from './sort-level-decoder';

const fitDocument = {
  id: 'hexa-fit-01',
  number: 1,
  difficulty: 'easy',
  figure: [
    [0, 0],
    [1, 0],
  ],
  pieces: [
    {
      id: 'a',
      cells: [
        [0, 0],
        [1, 0],
      ],
    },
  ],
  parMoves: 1,
  parSeconds: 20,
};
const sortDocument = {
  id: 'hexa-sort-01',
  number: 1,
  difficulty: 'easy',
  goals: 2,
  colors: ['red', 'blue'],
};

describe('FitLevelDecoder', () => {
  it('should_read_a_fit_level_when_the_document_is_valid', () => {
    // Act
    const level = new FitLevelDecoder().decode(fitDocument);

    // Assert
    expect(level).toEqual({ ...fitDocument, gameId: HEXA_FIT, difficulty: Difficulty.Easy });
  });

  it.each([
    { name: 'a_field_is_missing', document: { ...fitDocument, parSeconds: undefined } },
    { name: 'a_cell_is_not_a_pair_of_integers', document: { ...fitDocument, figure: [[0, 0.5]] } },
    { name: 'the_difficulty_is_unknown', document: { ...fitDocument, difficulty: 'extreme' } },
    { name: 'it_breaks_an_invariant', document: { ...fitDocument, parMoves: 0 } },
  ])('should_reject_the_document_when_$name', ({ document }) => {
    // Act
    const decode = () => new FitLevelDecoder().decode(document);

    // Assert
    expect(decode).toThrow(InvalidLevelError);
  });
});

describe('SortLevelDecoder', () => {
  it('should_read_a_sort_level_when_the_document_is_valid', () => {
    // Act
    const level = new SortLevelDecoder().decode(sortDocument);

    // Assert
    expect(level).toEqual({ ...sortDocument, gameId: HEXA_SORT, difficulty: Difficulty.Easy });
  });

  it.each([
    { name: 'the_goals_are_text', document: { ...sortDocument, goals: '2' } },
    { name: 'it_breaks_an_invariant', document: { ...sortDocument, colors: [] } },
  ])('should_reject_the_document_when_$name', ({ document }) => {
    // Act
    const decode = () => new SortLevelDecoder().decode(document);

    // Assert
    expect(decode).toThrow(InvalidLevelError);
  });
});
