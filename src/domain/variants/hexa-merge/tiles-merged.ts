import { GameEvent } from '../../engine/game-event';

/** Tiles merged in one slide: the value of each tile the merges produced (MRG-07 scores them). */
export class TilesMerged extends GameEvent {
  constructor(readonly values: readonly number[]) {
    super();
  }

  get points(): number {
    return this.values.reduce((sum, v) => sum + v, 0);
  }
}
