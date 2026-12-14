import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';

import fit01 from '../../../assets/levels/hexa-fit/01.json';
import fit02 from '../../../assets/levels/hexa-fit/02.json';
import fit03 from '../../../assets/levels/hexa-fit/03.json';
import fit04 from '../../../assets/levels/hexa-fit/04.json';
import fit05 from '../../../assets/levels/hexa-fit/05.json';
import fit06 from '../../../assets/levels/hexa-fit/06.json';
import fit07 from '../../../assets/levels/hexa-fit/07.json';
import fit08 from '../../../assets/levels/hexa-fit/08.json';
import fit09 from '../../../assets/levels/hexa-fit/09.json';
import fit10 from '../../../assets/levels/hexa-fit/10.json';
import fit11 from '../../../assets/levels/hexa-fit/11.json';
import fit12 from '../../../assets/levels/hexa-fit/12.json';
import fit13 from '../../../assets/levels/hexa-fit/13.json';
import fit14 from '../../../assets/levels/hexa-fit/14.json';
import fit15 from '../../../assets/levels/hexa-fit/15.json';
import sort01 from '../../../assets/levels/hexa-sort/01.json';
import sort02 from '../../../assets/levels/hexa-sort/02.json';
import sort03 from '../../../assets/levels/hexa-sort/03.json';
import sort04 from '../../../assets/levels/hexa-sort/04.json';
import sort05 from '../../../assets/levels/hexa-sort/05.json';
import sort06 from '../../../assets/levels/hexa-sort/06.json';
import sort07 from '../../../assets/levels/hexa-sort/07.json';
import sort08 from '../../../assets/levels/hexa-sort/08.json';
import sort09 from '../../../assets/levels/hexa-sort/09.json';
import sort10 from '../../../assets/levels/hexa-sort/10.json';
import { BundledLevelSource } from './bundled-level-source';

/**
 * The level files bundled with the app (FUN-05, FIT-07, SRT-07): Metro only bundles files it sees imported, so
 * a new level is its JSON file in assets/levels/<game>/ plus one line here. Reading another format would be
 * another ILevelSource, not a change to this list's users.
 */
export const BUNDLED_LEVEL_FILES: ReadonlyMap<string, readonly unknown[]> = new Map<
  string,
  readonly unknown[]
>([
  [
    HEXA_FIT,
    [
      fit01,
      fit02,
      fit03,
      fit04,
      fit05,
      fit06,
      fit07,
      fit08,
      fit09,
      fit10,
      fit11,
      fit12,
      fit13,
      fit14,
      fit15,
    ],
  ],
  [HEXA_SORT, [sort01, sort02, sort03, sort04, sort05, sort06, sort07, sort08, sort09, sort10]],
]);

/** The bundled files as a level source: what the app reads when the API cannot give the levels. */
export const BUNDLED_LEVELS = new BundledLevelSource(BUNDLED_LEVEL_FILES);
