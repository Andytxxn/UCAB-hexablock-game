import { relative, sep } from 'node:path';

import { SourceFile, SRC_DIR } from './dependency-rule';

// A match is built by IGameVariantFactory.createEngine and changed through GameEngine (play, undo,
// redo). TypeScript has no package-private, so this test keeps the rest of the code off the internals.
const ENGINE_MODULE = ['domain', 'engine'].join(sep);
const NEW_ENGINE = /new\s+GameEngine\s*[<(]/;
const INTERNAL_IMPORT = /from\s+['"][^'"]*engine\/snapshot-history['"]/;

export function findEngineBypasses(files: SourceFile[]): string[] {
  return files
    .filter(({ path }) => !relative(SRC_DIR, path).startsWith(ENGINE_MODULE))
    .flatMap(({ path, source }) => {
      const where = relative(SRC_DIR, path);
      const found: string[] = [];
      if (NEW_ENGINE.test(source))
        found.push(`${where}: builds a GameEngine; use the variant factory`);
      if (INTERNAL_IMPORT.test(source))
        found.push(`${where}: imports an engine internal; use GameEngine`);
      return found;
    });
}
