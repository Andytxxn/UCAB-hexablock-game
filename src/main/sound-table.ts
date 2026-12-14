import { SoundTable } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { IFitEventVisitor } from '@/domain/variants/hexa-fit/fit-event-visitor';
import { ILinesEventVisitor } from '@/domain/variants/hexa-lines/lines-event-visitor';
import { IMergeEventVisitor } from '@/domain/variants/hexa-merge/merge-event-visitor';
import { ISortEventVisitor } from '@/domain/variants/hexa-sort/sort-event-visitor';

/** The events of every variant of the app: a fifth variant adds its visitor here. */
export type AppEventVisitor = ILinesEventVisitor &
  IFitEventVisitor &
  ISortEventVisitor &
  IMergeEventVisitor;

/**
 * Which effect each domain event plays, under the name of its visitor handler. A new variant adds its events
 * here; an event with no row is silent. It is apart from `audio.ts` so that it can be read without loading
 * expo-audio.
 */
export const SOUNDS: SoundTable<AppEventVisitor> = {
  piecePlaced: SoundEffect.Move,
  fitPiecePlaced: SoundEffect.Move,
  fitPieceRemoved: SoundEffect.Move,
  fitPieceRotated: SoundEffect.Move,
  stackPlaced: SoundEffect.Move,
  tokensTransferred: SoundEffect.Move,
  tilesSlid: SoundEffect.Move,
  linesCleared: SoundEffect.Clear,
  stackCleared: SoundEffect.Clear,
  tilesMerged: SoundEffect.Clear,
  gameWon: SoundEffect.Win,
  gameLost: SoundEffect.Lose,
};
