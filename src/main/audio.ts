import { GameEventType, SoundEffectListener } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { GameLost, GameWon } from '@/domain/engine/game-event';
import { LinesCleared } from '@/domain/variants/hexa-lines/lines-cleared';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { TilesMerged } from '@/domain/variants/hexa-merge/tiles-merged';
import { StackCleared } from '@/domain/variants/hexa-sort/stack-cleared';
import { TokensTransferred } from '@/domain/variants/hexa-sort/tokens-transferred';
import { ExpoSoundPlayer } from '@/infrastructure/audio/expo-sound-player';
import { EVENT_BUS } from './event-bus';
import clearSound from '../../assets/sounds/clear.ogg';
import loseSound from '../../assets/sounds/lose.ogg';
import moveSound from '../../assets/sounds/move.ogg';
import musicSound from '../../assets/sounds/music.ogg';
import winSound from '../../assets/sounds/win.ogg';

/** The app's only sound player (FUN-10): the listener plays through it and the preferences mute it. */
export const SOUND_PLAYER = new ExpoSoundPlayer(
  {
    [SoundEffect.Move]: moveSound,
    [SoundEffect.Clear]: clearSound,
    [SoundEffect.Win]: winSound,
    [SoundEffect.Lose]: loseSound,
  },
  musicSound,
);

/**
 * Which effect each domain event plays. A new variant adds its events here; an event with no row is silent.
 * Hexa Fit publishes no event when a piece is placed, so only its victory sounds.
 */
const SOUNDS = new Map<GameEventType, SoundEffect>([
  [PiecePlaced, SoundEffect.Move],
  [TokensTransferred, SoundEffect.Move],
  [LinesCleared, SoundEffect.Clear],
  [StackCleared, SoundEffect.Clear],
  [TilesMerged, SoundEffect.Clear],
  [GameWon, SoundEffect.Win],
  [GameLost, SoundEffect.Lose],
]);

EVENT_BUS.subscribe(new SoundEffectListener(SOUNDS, SOUND_PLAYER));
