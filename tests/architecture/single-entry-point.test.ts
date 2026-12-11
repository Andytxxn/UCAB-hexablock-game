/**
 * @jest-environment node
 */
import { join } from 'node:path';

import { readSourceFiles, SRC_DIR } from './dependency-rule';
import { findEngineBypasses } from './single-entry-point';

const file = (path: string, source: string) => ({ path: join(SRC_DIR, path), source });

describe('single entry point to a match', () => {
  it('should_report_a_bypass_when_an_engine_is_built_outside_the_engine_module', () => {
    // Arrange
    const files = [
      file(
        'application/use-cases/start-game.ts',
        'const engine = new GameEngine(state, rules, scoring, bus, limit);',
      ),
    ];

    // Act
    const bypasses = findEngineBypasses(files);

    // Assert
    expect(bypasses).toHaveLength(1);
  });

  it.each(['undo/snapshot-history', 'undo/snapshot', 'game-engine'])(
    'should_report_a_bypass_when_the_internal_%s_is_imported_outside_the_engine_module',
    (internal) => {
      // Arrange
      const files = [
        file(
          'application/use-cases/apply-move.ts',
          `import { X } from '@/domain/engine/${internal}';`,
        ),
      ];

      // Act
      const bypasses = findEngineBypasses(files);

      // Assert
      expect(bypasses).toHaveLength(1);
    },
  );

  it('should_report_a_bypass_when_an_undoable_match_is_built_outside_the_engine_module', () => {
    // Arrange
    const files = [file('application/use-cases/start-game.ts', 'new UndoableMatch(engine, 1);')];

    // Act
    const bypasses = findEngineBypasses(files);

    // Assert
    expect(bypasses).toHaveLength(1);
  });

  it('should_accept_the_engine_module_building_and_wiring_its_own_parts', () => {
    // Arrange
    const files = [
      file(
        'domain/engine/variant-factory.ts',
        "import { SnapshotHistory } from './snapshot-history';\nreturn new GameEngine(a, b, c, d, e);",
      ),
    ];

    // Act
    const bypasses = findEngineBypasses(files);

    // Assert
    expect(bypasses).toEqual([]);
  });

  it('should_find_no_bypass_when_scanning_the_real_src_directory', () => {
    // Arrange
    const files = readSourceFiles(SRC_DIR);

    // Act
    const bypasses = findEngineBypasses(files);

    // Assert
    expect(bypasses).toEqual([]);
  });
});
