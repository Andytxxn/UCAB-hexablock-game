import { GameEvent } from '../../engine/game-event';
import { IMergeEventVisitor } from './merge-event-visitor';

/** Tiles merged in one slide: the value of each tile the merges produced (MRG-07 scores them). */
export class TilesMerged extends GameEvent {
  constructor(readonly values: readonly number[]) {
    super();
  }

  accept(visitor: IMergeEventVisitor): void {
    visitor.tilesMerged?.(this);
  }

  get points(): number {
    return this.values.reduce((sum, v) => sum + v, 0);
  }
}
