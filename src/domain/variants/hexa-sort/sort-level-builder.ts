import { LevelBuilder } from '../../levels/level-builder';
import { TokenColor } from './color-stack';
import { HEXA_SORT } from './hexa-sort-id';
import { SortLevel } from './sort-level';

/** Builds a Hexa Sort level, checking that it has goals and a palette with no repeated colour. */
export class SortLevelBuilder extends LevelBuilder<SortLevel> {
  private goalCount = 0;
  private palette: readonly TokenColor[] = [];

  goals(count: number): this {
    this.goalCount = count;
    return this;
  }

  colors(palette: readonly TokenColor[]): this {
    this.palette = palette;
    return this;
  }

  build(): SortLevel {
    const definition = this.definition(HEXA_SORT);
    if (!Number.isInteger(this.goalCount) || this.goalCount < 1)
      this.reject('it needs 1 goal or more');
    if (this.palette.length === 0) this.reject('it needs at least one colour');
    if (new Set(this.palette).size !== this.palette.length) this.reject('a colour is repeated');
    return { ...definition, goals: this.goalCount, colors: this.palette };
  }
}
