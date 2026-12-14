/**
 * @jest-environment node
 */
import { join } from 'node:path';

import { readSourceFiles, SRC_DIR } from './dependency-rule';
import {
  findImportsOfTestsInSrc,
  findTestFilesInSrc,
  findTestsOffTheirTestingApi,
  readSuitesBehindATestingApi,
  TESTS_DIR,
} from './test-separation';

const inSrc = (path: string, source = '') => ({ path: join(SRC_DIR, path), source });
const inTests = (path: string, source = '') => ({ path: join(TESTS_DIR, path), source });

describe('test separation: tests live in tests/ and speak through their Testing API', () => {
  it('should_report_the_file_when_a_test_is_next_to_the_code', () => {
    // Arrange
    const files = [
      inSrc('domain/engine/game-engine.test.ts'),
      inSrc('domain/engine/game-engine.ts'),
    ];

    // Act
    const testFiles = findTestFilesInSrc(files);

    // Assert
    expect(testFiles).toEqual(['domain/engine/game-engine.test.ts']);
  });

  it.each([
    "import { FakeClock } from '@tests/support/doubles/fake-clock';",
    "import { FakeClock } from '../../../tests/support/doubles/fake-clock';",
  ])('should_report_the_import_when_production_code_imports_%s', (source) => {
    // Arrange
    const files = [inSrc('domain/engine/game-engine.ts', source)];

    // Act
    const imports = findImportsOfTestsInSrc(files);

    // Assert
    expect(imports).toHaveLength(1);
  });

  it('should_accept_the_imports_when_production_code_imports_only_production_code', () => {
    // Arrange
    const files = [
      inSrc(
        'application/use-cases/start-game.ts',
        "import { IMatch } from '@/domain/engine/match';\nimport { z } from 'zod';",
      ),
    ];

    // Act
    const imports = findImportsOfTestsInSrc(files);

    // Assert
    expect(imports).toEqual([]);
  });

  it.each([
    {
      breach: 'imports_production_code',
      source: "import { HexCoord } from '@/domain/hex/hex-coord';",
    },
    {
      breach: 'imports_a_fake',
      source: "import { FakeClock } from '@tests/support/doubles/fake-clock';",
    },
    { breach: 'imports_an_object_mother', source: "import { M } from '@tests/support/mothers/m';" },
    { breach: 'asserts_by_itself', source: 'expect(match.stats.score).toBe(3);' },
    { breach: 'makes_a_mock', source: 'const save = jest.fn();' },
    { breach: 'mocks_a_module', source: "jest.mock('expo-sqlite');" },
  ])('should_report_the_test_when_a_unit_test_$breach', ({ source }) => {
    // Arrange
    const files = [inTests('unit/domain/hexa-lines.test.ts', source)];

    // Act
    const breaches = findTestsOffTheirTestingApi(files);

    // Assert
    expect(breaches).toHaveLength(1);
  });

  it('should_accept_the_test_when_it_imports_only_its_testing_api', () => {
    // Arrange
    const files = [
      inTests(
        'unit/domain/hexa-lines.test.ts',
        "import { HexaLinesTestAPI } from '@tests/support/api/hexa-lines-test-api';\ngame.thenTheScoreIs(3);",
      ),
    ];

    // Act
    const breaches = findTestsOffTheirTestingApi(files);

    // Assert
    expect(breaches).toEqual([]);
  });

  it('should_accept_the_test_when_it_is_an_integration_test_that_calls_the_adapters', () => {
    // Arrange
    const files = [
      inTests(
        'integration/backend.test.ts',
        "import { HttpClient } from '@/infrastructure/api/http-client';\nexpect(1).toBe(1);",
      ),
    ];

    // Act
    const breaches = findTestsOffTheirTestingApi(files);

    // Assert
    expect(breaches).toEqual([]);
  });

  it('should_find_no_test_file_when_scanning_the_src_directory', () => {
    // Arrange
    const files = readSourceFiles(SRC_DIR);

    // Act
    const testFiles = findTestFilesInSrc(files);

    // Assert
    expect(testFiles).toEqual([]);
  });

  it('should_find_no_import_of_the_tests_folder_when_scanning_the_src_directory', () => {
    // Arrange
    const files = readSourceFiles(SRC_DIR);

    // Act
    const imports = findImportsOfTestsInSrc(files);

    // Assert
    expect(imports).toEqual([]);
  });

  it('should_find_only_testing_api_imports_and_no_assertions_when_scanning_the_unit_and_ui_tests', () => {
    // Arrange
    const files = readSuitesBehindATestingApi();

    // Act
    const breaches = findTestsOffTheirTestingApi(files);

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(breaches).toEqual([]);
  });
});
