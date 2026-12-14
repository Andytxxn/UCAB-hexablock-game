import { GameWon } from '../../engine/game-event';
import { IGameRules, Turn } from '../../engine/game-rules';
import { PieceId } from './fit-piece';
import { IFitMove } from './fit-move';
import { FitState } from './fit-state';

/**
 * The rules of Hexa Fit: the move plays itself on the state (place, remove or rotate) and names its own event, so
 * the rules never ask which kind they got. The match is won once the figure is covered (FIT-04). There is no
 * defeat (FIT-05): a match goes on until the figure is covered.
 */
export class FitRules implements IGameRules<PieceId, IFitMove, FitState> {
  playTurn(state: FitState, move: IFitMove): Turn<FitState> | undefined {
    const newState = move.playOn(state);
    if (!newState) return undefined;
    const events = newState.isCovered ? [move.event(), new GameWon()] : [move.event()];
    return { newState, events };
  }

  canContinue(state: FitState): boolean {
    return !state.isCovered;
  }
}
