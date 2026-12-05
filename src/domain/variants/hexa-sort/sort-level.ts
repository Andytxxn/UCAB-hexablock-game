import { LevelDefinition } from '../../levels/level-definition';
import { TokenColor } from './color-stack';

/** A Hexa Sort level, as its configuration file gives it (SRT-05, SRT-07). */
export interface SortLevel extends LevelDefinition {
  /** Stacks to clear to win. */
  readonly goals: number;
  /** The colours its stacks are drawn from: more colours, harder level. */
  readonly colors: readonly TokenColor[];
}
