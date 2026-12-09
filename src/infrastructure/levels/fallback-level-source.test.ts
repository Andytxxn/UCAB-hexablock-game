import { NetworkError } from '@/application/ports/out/network-error';

import { FakeLevelSource } from '../../../tests/fakes/fake-level-source';
import { FallbackLevelSource } from './fallback-level-source';

const DOWNLOADED = [{ id: 'hexa-sort-1', from: 'api' }];
const BUNDLED = [{ id: 'hexa-sort-1', from: 'assets' }];

describe('FallbackLevelSource', () => {
  it('should_give_the_primary_documents_when_the_primary_has_levels', async () => {
    // Arrange
    const source = new FallbackLevelSource(
      new FakeLevelSource({ 'hexa-sort': DOWNLOADED }),
      new FakeLevelSource({ 'hexa-sort': BUNDLED }),
    );

    // Act
    const documents = await source.documents('hexa-sort');

    // Assert
    expect(documents).toEqual(DOWNLOADED);
  });

  it('should_give_the_fallback_documents_when_the_primary_fails', async () => {
    // Arrange
    const source = new FallbackLevelSource(
      new FakeLevelSource().failWith(new NetworkError('offline')),
      new FakeLevelSource({ 'hexa-sort': BUNDLED }),
    );

    // Act
    const documents = await source.documents('hexa-sort');

    // Assert
    expect(documents).toEqual(BUNDLED);
  });

  it('should_give_the_fallback_documents_when_the_primary_has_no_levels', async () => {
    // Arrange
    const source = new FallbackLevelSource(
      new FakeLevelSource({ 'hexa-sort': [] }),
      new FakeLevelSource({ 'hexa-sort': BUNDLED }),
    );

    // Act
    const documents = await source.documents('hexa-sort');

    // Assert
    expect(documents).toEqual(BUNDLED);
  });
});
