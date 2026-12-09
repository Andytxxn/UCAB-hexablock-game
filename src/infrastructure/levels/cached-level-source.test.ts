import { NetworkError } from '@/application/ports/out/network-error';

import { FakeLevelSource } from '../../../tests/fakes/fake-level-source';
import { CachedLevelSource } from './cached-level-source';

const SORT = [{ id: 'hexa-sort-1' }];
const FIT = [{ id: 'hexa-fit-1' }];

describe('CachedLevelSource', () => {
  it('should_give_the_documents_of_the_source_when_read_for_the_first_time', async () => {
    // Arrange
    const source = new CachedLevelSource(new FakeLevelSource({ 'hexa-sort': SORT }));

    // Act
    const documents = await source.documents('hexa-sort');

    // Assert
    expect(documents).toEqual(SORT);
  });

  it('should_read_the_source_once_when_the_same_game_is_read_again', async () => {
    // Arrange
    const inner = new FakeLevelSource({ 'hexa-sort': SORT });
    const source = new CachedLevelSource(inner);
    await source.documents('hexa-sort');

    // Act
    await source.documents('hexa-sort');

    // Assert
    expect(inner.reads).toBe(1);
  });

  it('should_read_the_source_once_when_two_reads_of_a_game_overlap', async () => {
    // Arrange
    const inner = new FakeLevelSource({ 'hexa-sort': SORT });
    const source = new CachedLevelSource(inner);

    // Act
    await Promise.all([source.documents('hexa-sort'), source.documents('hexa-sort')]);

    // Assert
    expect(inner.reads).toBe(1);
  });

  it('should_give_each_game_its_own_documents_when_two_games_are_read', async () => {
    // Arrange
    const source = new CachedLevelSource(
      new FakeLevelSource({ 'hexa-sort': SORT, 'hexa-fit': FIT }),
    );
    await source.documents('hexa-sort');

    // Act
    const documents = await source.documents('hexa-fit');

    // Assert
    expect(documents).toEqual(FIT);
  });

  it('should_read_the_source_again_when_the_last_read_failed', async () => {
    // Arrange
    const inner = new FakeLevelSource().failWith(new NetworkError('offline'));
    const source = new CachedLevelSource(inner);
    await source.documents('hexa-sort').catch(() => undefined);

    // Act
    await source.documents('hexa-sort').catch(() => undefined);

    // Assert
    expect(inner.reads).toBe(2);
  });
});
