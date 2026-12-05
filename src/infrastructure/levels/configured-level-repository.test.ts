import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';

import { BundledLevelSource } from './bundled-level-source';
import { ConfiguredLevelRepository } from './configured-level-repository';
import { SortLevelDecoder } from './sort-level-decoder';

const sortLevel = (number: number) => ({
  id: `hexa-sort-${number}`,
  number,
  difficulty: 'easy',
  goals: 2,
  colors: ['red'],
});

/** A repository of Hexa Sort levels read from the given documents. */
const repositoryOf = (documents: unknown[]) =>
  new ConfiguredLevelRepository(
    HEXA_SORT,
    new BundledLevelSource(new Map([[HEXA_SORT, documents]])),
    new SortLevelDecoder(),
  );

describe('ConfiguredLevelRepository', () => {
  it('should_list_the_levels_sorted_by_number_when_the_files_come_in_any_order', async () => {
    // Arrange
    const repository = repositoryOf([sortLevel(2), sortLevel(1)]);

    // Act
    const levels = await repository.findAll(HEXA_SORT);

    // Assert
    expect(levels.map((l) => l.number)).toEqual([1, 2]);
  });

  it('should_list_no_levels_when_asked_for_another_game', async () => {
    // Arrange
    const repository = repositoryOf([sortLevel(1)]);

    // Act
    const levels = await repository.findAll('hexa-fit');

    // Assert
    expect(levels).toEqual([]);
  });

  it.each([
    { number: 2, found: 'hexa-sort-2' },
    { number: 9, found: undefined },
  ])('should_find_level_$number_or_nothing_when_asked_by_number', async ({ number, found }) => {
    // Arrange
    const repository = repositoryOf([sortLevel(1), sortLevel(2)]);

    // Act
    const level = await repository.findByNumber(HEXA_SORT, number);

    // Assert
    expect(level?.id).toBe(found);
  });

  it.each([
    { name: 'a_file_is_not_valid', documents: [sortLevel(1), { ...sortLevel(2), goals: 0 }] },
    { name: 'two_files_share_a_number', documents: [sortLevel(1), sortLevel(1)] },
  ])('should_reject_the_levels_when_$name', async ({ documents }) => {
    // Act
    const levels = repositoryOf(documents).findAll(HEXA_SORT);

    // Assert
    await expect(levels).rejects.toThrow(InvalidLevelError);
  });
});
