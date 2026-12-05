import { GameEvent } from '../../engine/game-event';

/** One move completed and cleared `lines` lines at once (LIN-04); more than one is a combo (LIN-05). */
export class LinesCleared extends GameEvent {
  constructor(readonly lines: number) {
    super();
  }
}
