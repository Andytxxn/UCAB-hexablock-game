import { IMove } from '@/domain/engine/move';

import { Gesture } from './gesture';

/** Strategy: how one variant reads a gesture as its move. */
export interface IGestureMapper<TMove extends IMove> {
  /** `undefined` for a gesture that is no move of this variant (too short, or of a kind it does not use). */
  toMove(gesture: Gesture): TMove | undefined;
}
