import { relative, sep } from 'node:path';

import { SourceFile, SRC_DIR } from './dependency-rule';

// The match aggregate has one way in: IGameVariantFactory.createEngine builds it, GameEngine plays,
// undoes and redoes. TypeScript has no package-private, so this test keeps the rest of the code out.
const ENGINE_MODULE = ['domain', 'engine'].join(sep);
const NEW_ENGINE = /new\s+GameEngine\s*[<(]/;
const INTERNAL_IMPORT = /from\s+['"][^'"]*engine\/(command-history|move-command)['"]/;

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
