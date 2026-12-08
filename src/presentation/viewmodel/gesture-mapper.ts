import { IMove } from '@/domain/engine/move';

import { Gesture } from './gesture';

/**
 * Strategy: how one variant reads a gesture as its move. It gets the match's current state, so a gesture can
 * name what is on screen (the piece in a slot, the piece on a cell) without the view carrying the variant's ids.
 * A variant whose gestures say everything (a swipe, a drop on a slot) ignores it.
 */
export interface IGestureMapper<TMove extends IMove, TState> {
  /** `undefined` for a gesture that is no move of this variant (too short, or of a kind it does not use). */
  toMove(gesture: Gesture, state: TState): TMove | undefined;
}
