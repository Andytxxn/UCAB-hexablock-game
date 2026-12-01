import { relative, sep } from 'node:path';

import { SourceFile, SRC_DIR } from './dependency-rule';

// A match is built by IGameVariantFactory.createMatch and played through IMatch (and IUndoable when the
// variant has undo). TypeScript has no package-private, so this test keeps the rest of the code off the
// engine's internals: building an engine or an undoable match by hand, or reaching snapshot/restore,
// would let a move skip the undo history.
const ENGINE_MODULE = ['domain', 'engine'].join(sep);
const NEW_MATCH = /new\s+(GameEngine|UndoableMatch)\s*[<(]/;
const INTERNAL_IMPORT = /from\s+['"][^'"]*engine\/(snapshot-history|snapshot|game-engine)['"]/;

export function findEngineBypasses(files: SourceFile[]): string[] {
  return files
    .filter(({ path }) => !relative(SRC_DIR, path).startsWith(ENGINE_MODULE))
    .flatMap(({ path, source }) => {
      const where = relative(SRC_DIR, path);
      const found: string[] = [];
      if (NEW_MATCH.test(source)) found.push(`${where}: builds a match; use the variant factory`);
      if (INTERNAL_IMPORT.test(source))
        found.push(`${where}: imports an engine internal; use IMatch`);
      return found;
    });
}
