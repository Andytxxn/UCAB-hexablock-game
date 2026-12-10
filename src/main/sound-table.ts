import { GameEventType } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { GameLost, GameWon } from '@/domain/engine/game-event';
import { FitPiecePlaced } from '@/domain/variants/hexa-fit/fit-piece-placed';
import { FitPieceRemoved } from '@/domain/variants/hexa-fit/fit-piece-removed';
import { FitPieceRotated } from '@/domain/variants/hexa-fit/fit-piece-rotated';
import { LinesCleared } from '@/domain/variants/hexa-lines/lines-cleared';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { TilesMerged } from '@/domain/variants/hexa-merge/tiles-merged';
import { TilesSlid } from '@/domain/variants/hexa-merge/tiles-slid';
import { StackCleared } from '@/domain/variants/hexa-sort/stack-cleared';
import { StackPlaced } from '@/domain/variants/hexa-sort/stack-placed';
import { TokensTransferred } from '@/domain/variants/hexa-sort/tokens-transferred';

/**
 * Which effect each domain event plays. A new variant adds its events here; an event with no row is silent. It is
 * apart from `audio.ts` so that it can be read without loading expo-audio.
 */
export const SOUNDS: ReadonlyMap<GameEventType, SoundEffect> = new Map<GameEventType, SoundEffect>([
  [PiecePlaced, SoundEffect.Move],
  [FitPiecePlaced, SoundEffect.Move],
  [FitPieceRemoved, SoundEffect.Move],
  [FitPieceRotated, SoundEffect.Move],
  [StackPlaced, SoundEffect.Move],
  [TokensTransferred, SoundEffect.Move],
  [TilesSlid, SoundEffect.Move],
  [LinesCleared, SoundEffect.Clear],
  [StackCleared, SoundEffect.Clear],
  [TilesMerged, SoundEffect.Clear],
  [GameWon, SoundEffect.Win],
  [GameLost, SoundEffect.Lose],
]);
